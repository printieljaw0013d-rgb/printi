import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

async function login(app: ReturnType<typeof createApp>, email: string, password: string) {
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  return response.body.data.accessToken as string;
}

describe('Administration', () => {
  const app = createApp();

  it('refuse le dashboard sans rôle staff', async () => {
    const token = await login(app, 'client@printi.tn', 'Client123!');
    const response = await request(app).get('/api/v1/admin/dashboard').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('retourne les KPI et graphiques pour un admin', async () => {
    const token = await login(app, 'admin@printi.tn', 'Admin123!');
    const response = await request(app)
      .get('/api/v1/admin/dashboard?range=year')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.kpis.orderCount).toBeGreaterThan(0);
    expect(response.body.data.kpis.collectedRevenueMillimes).toBeGreaterThan(0);
    expect(response.body.data.revenueSeries.length).toBeGreaterThan(0);
    expect(response.body.data.latestOrders.length).toBeGreaterThan(0);
    expect(response.body.data.stockAlerts.length).toBeGreaterThan(0);
  });
});
