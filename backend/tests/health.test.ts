import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('GET /health', () => {
  const app = createApp();

  it("retourne le statut opérationnel de l'API", async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.service).toBe('printi-el-jaw-api');
    expect(response.body.timezone).toBe('Africa/Tunis');
    expect(response.body.version).toBeDefined();
    expect(response.body.database).toBe('unconfigured');
  });

  it('expose aussi la route versionnée /api/v1/health', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('répond au ping léger /health/live sans interroger la base', async () => {
    const response = await request(app).get('/health/live');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
