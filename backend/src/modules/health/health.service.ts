import { APP_NAME, APP_VERSION, DEFAULT_TIMEZONE, type HealthResponse } from '@printi/shared';
import { env } from '../../config/env.js';
import { pingSupabase } from '../../config/supabase.js';

export async function getHealth(): Promise<HealthResponse> {
  const database = await pingSupabase();

  return {
    status: database === 'error' ? 'degraded' : 'ok',
    service: `${APP_NAME.toLowerCase().replaceAll('_', '-')}-api`,
    version: APP_VERSION,
    timestamp: new Date().toISOString(),
    timezone: DEFAULT_TIMEZONE,
    uptimeSeconds: Math.floor(process.uptime()),
    environment: env.NODE_ENV,
    database,
  };
}
