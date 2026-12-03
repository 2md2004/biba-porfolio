import 'server-only';

import { redirect } from 'next/navigation';
import { getSupabasePublicEnvironment } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { adminPath } from '@/lib/admin/paths';

export async function requireAdmin() {
  if (!getSupabasePublicEnvironment()) redirect(adminPath('login?setup=1'));

  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError?.name === 'AuthSessionMissingError') redirect(adminPath('login'));
  if (sessionError) {
    throw new Error(`Impossible de vérifier la session administrateur : ${sessionError.message}`);
  }
  if (!session) redirect(adminPath('login'));

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError?.name === 'AuthSessionMissingError') redirect(adminPath('login'));
  if (userError) {
    throw new Error(`Impossible de vérifier la session administrateur : ${userError.message}`);
  }
  if (!user) redirect(adminPath('login'));

  const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin');

  if (adminError) {
    throw new Error(`Impossible de vérifier les droits administrateur : ${adminError.message}`);
  }
  if (!isAdmin) redirect(adminPath('login?access=denied'));

  return user;
}
