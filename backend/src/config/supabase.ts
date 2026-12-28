import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from './env.js';

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !value.includes('your-project') && !value.includes('your-'));
}

export function isSupabaseConfigured(): boolean {
  return isConfigured(env.SUPABASE_URL) && isConfigured(env.SUPABASE_ANON_KEY);
}

export function createAnonClient(): SupabaseClient | null {
  if (!isSupabaseConfigured() || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return null;
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createUserClient(accessToken: string): SupabaseClient | null {
  if (!isSupabaseConfigured() || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return null;
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export function createServiceClient(): SupabaseClient | null {
  if (!isConfigured(env.SUPABASE_URL) || !isConfigured(env.SUPABASE_SERVICE_ROLE_KEY)) {
    return null;
  }

  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function pingSupabase(): Promise<'unconfigured' | 'ok' | 'error'> {
  const client = createServiceClient() ?? createAnonClient();
  if (!client) {
    return 'unconfigured';
  }

  const { error } = await client.from('site_settings').select('key').limit(1);
  return error ? 'error' : 'ok';
}
