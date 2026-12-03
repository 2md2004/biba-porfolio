export type SupabasePublicEnvironment = {
  url: string;
  anonKey: string;
};

export function getSupabasePublicEnvironment(): SupabasePublicEnvironment | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;

  try {
    new URL(url);
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL doit être une URL valide.');
  }

  return { url, anonKey };
}

export function requireSupabasePublicEnvironment(): SupabasePublicEnvironment {
  const environment = getSupabasePublicEnvironment();
  if (!environment) {
    throw new Error(
      'Supabase n’est pas configuré. Ajoute NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans .env.local.',
    );
  }
  return environment;
}
