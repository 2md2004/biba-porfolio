'use client';

import { createBrowserClient } from '@supabase/ssr';
import { requireSupabasePublicEnvironment } from './env';
import type { Database } from './database.types';

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createSupabaseBrowserClient() {
  if (!browserClient) {
    const { url, anonKey } = requireSupabasePublicEnvironment();
    browserClient = createBrowserClient<Database>(url, anonKey);
  }

  return browserClient;
}
