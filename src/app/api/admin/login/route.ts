import { createHmac } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/service';
import {
  getSupabasePublicEnvironment,
  type SupabasePublicEnvironment,
} from '@/lib/supabase/env';

const noStoreHeaders = { 'Cache-Control': 'no-store' };

function jsonResponse(
  message: string,
  status: number,
  headers: Record<string, string> = {},
) {
  return NextResponse.json(
    { message },
    { status, headers: { ...noStoreHeaders, ...headers } },
  );
}

function getClientAddress(request: NextRequest) {
  const trustedAddress = request.headers.get('x-real-ip')?.trim();
  const forwardedAddresses = request.headers
    .get('x-forwarded-for')
    ?.split(',')
    .map((address) => address.trim())
    .filter(Boolean);

  return (
    trustedAddress ||
    forwardedAddresses?.[forwardedAddresses.length - 1] ||
    'unknown'
  );
}

function getFingerprint(address: string, secret: string) {
  return createHmac('sha256', secret)
    .update(`biba-admin-login:${address}`)
    .digest('hex');
}

function lockoutResponse(retryAfterSeconds: number) {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  const duration =
    minutes > 0
      ? `${minutes} minute${minutes === 1 ? '' : 's'}`
      : `${retryAfterSeconds} seconde${retryAfterSeconds === 1 ? '' : 's'}`;

  return jsonResponse(
    `Trop de tentatives. Accès bloqué; réessaie dans ${duration}.`,
    429,
    { 'Retry-After': String(retryAfterSeconds) },
  );
}

function rateLimitSetupResponse() {
  return jsonResponse(
    'La protection de connexion n’est pas configurée. Vérifie la migration Supabase et la variable serveur SUPABASE_SERVICE_ROLE_KEY.',
    503,
  );
}

async function closeSession(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  context: string,
) {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error(context, error.message);
      return false;
    }
    return true;
  } catch (cause) {
    console.error(context, cause);
    return false;
  }
}

async function failedLoginResponse(
  rateLimiter: ReturnType<typeof createSupabaseServiceClient>,
  fingerprint: string,
) {
  try {
    const failureResult = await rateLimiter.rpc('record_admin_login_failure', {
      p_fingerprint: fingerprint,
    });
    if (failureResult.error) {
      console.error(
        'Could not record an admin login failure.',
        failureResult.error.message,
      );
      return rateLimitSetupResponse();
    }

    const failureState = failureResult.data?.[0];
    if (!failureState) return rateLimitSetupResponse();
    if (failureState.locked) {
      return lockoutResponse(failureState.retry_after_seconds);
    }

    return jsonResponse('Identifiants invalides ou compte non autorisé.', 401);
  } catch (cause) {
    console.error('Could not record an admin login failure.', cause);
    return rateLimitSetupResponse();
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).origin !== request.nextUrl.origin) {
        return jsonResponse('Origine de requête non autorisée.', 403);
      }
    } catch {
      return jsonResponse('Origine de requête invalide.', 403);
    }
  }

  if (!request.headers.get('content-type')?.includes('application/json')) {
    return jsonResponse('Format de requête invalide.', 415);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse('Corps de requête invalide.', 400);
  }

  if (!payload || typeof payload !== 'object') {
    return jsonResponse('Identifiants invalides.', 400);
  }

  const email = 'email' in payload ? payload.email : null;
  const password = 'password' in payload ? payload.password : null;
  if (
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    !password.trim()
  ) {
    return jsonResponse('Renseigne ton e-mail et ton mot de passe.', 400);
  }

  let environment: SupabasePublicEnvironment | null;
  try {
    environment = getSupabasePublicEnvironment();
  } catch (cause) {
    console.error('Supabase public environment is invalid.', cause);
    return rateLimitSetupResponse();
  }
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!environment || !serviceRoleKey) return rateLimitSetupResponse();

  let rateLimiter: ReturnType<typeof createSupabaseServiceClient>;
  try {
    rateLimiter = createSupabaseServiceClient();
  } catch (cause) {
    console.error('Could not create the admin rate-limit client.', cause);
    return rateLimitSetupResponse();
  }

  const fingerprint = getFingerprint(getClientAddress(request), serviceRoleKey);
  try {
    const claimResult = await rateLimiter.rpc('claim_admin_login_attempt', {
      p_fingerprint: fingerprint,
    });
    if (claimResult.error) {
      console.error(
        'Could not check the admin login rate limit.',
        claimResult.error.message,
      );
      return rateLimitSetupResponse();
    }

    const claim = claimResult.data?.[0];
    if (!claim) return rateLimitSetupResponse();
    if (!claim.allowed) return lockoutResponse(claim.retry_after_seconds);
  } catch (cause) {
    console.error('Could not check the admin login rate limit.', cause);
    return rateLimitSetupResponse();
  }

  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch (cause) {
    console.error('Could not create the server-side Supabase auth client.', cause);
    return rateLimitSetupResponse();
  }

  try {
    const signInResult = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (signInResult.error || !signInResult.data.user) {
      return failedLoginResponse(rateLimiter, fingerprint);
    }
  } catch (cause) {
    console.error('Supabase admin sign-in request failed.', cause);
    return jsonResponse('Le service de connexion est momentanément indisponible.', 503);
  }

  let isAdmin: boolean | null;
  let adminError: { message: string } | null;
  try {
    const result = await supabase.rpc('is_admin');
    isAdmin = result.data;
    adminError = result.error;
  } catch (cause) {
    console.error('Could not verify the admin role.', cause);
    await closeSession(supabase, 'Could not clear an unverified admin session.');
    return jsonResponse('Impossible de vérifier les droits administrateur.', 503);
  }
  if (adminError) {
    await closeSession(supabase, 'Could not clear an unverified admin session.');
    const { error: clearError } = await rateLimiter.rpc(
      'clear_admin_login_attempt',
      { p_fingerprint: fingerprint },
    );
    if (clearError) {
      console.error('Could not clear admin login attempts.', clearError.message);
    }
    console.error('Could not verify the admin role.', adminError.message);
    return jsonResponse('Impossible de vérifier les droits administrateur.', 503);
  }

  if (!isAdmin) {
    const sessionClosed = await closeSession(
      supabase,
      'Could not sign out a non-admin account.',
    );
    if (!sessionClosed) {
      return jsonResponse('La session du compte n’a pas pu être fermée.', 503);
    }
    return failedLoginResponse(rateLimiter, fingerprint);
  }

  const { error: clearError } = await rateLimiter.rpc(
    'clear_admin_login_attempt',
    { p_fingerprint: fingerprint },
  );
  if (clearError) {
    console.error('Could not clear admin login attempts.', clearError.message);
    await closeSession(supabase, 'Could not clear the admin session.');
    return rateLimitSetupResponse();
  }

  return NextResponse.json(
    { message: 'Connexion réussie.' },
    { headers: noStoreHeaders },
  );
}
