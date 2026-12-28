export type HealthStatus = 'ok' | 'degraded' | 'error';

export type DatabaseHealth = 'unconfigured' | 'ok' | 'error';

export interface HealthResponse {
  status: HealthStatus;
  service: string;
  version: string;
  timestamp: string;
  timezone: string;
  uptimeSeconds: number;
  environment: string;
  database: DatabaseHealth;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
