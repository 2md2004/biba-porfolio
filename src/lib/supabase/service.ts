import 'server-only';

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import { requireSupabasePublicEnvironment } from './env';

export function createSupabaseServiceClient() {
  const { url } = requireSupabasePublicEnvironment();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY n’est pas configurée côté serveur.');
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
