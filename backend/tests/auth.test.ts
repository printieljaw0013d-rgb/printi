import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('Authentification API', () => {
  const app = createApp();

  it('inscrit un client et retourne une session', async () => {
    const email = `client-${Date.now()}@printi.tn`;
    const response = await request(app).post('/api/v1/auth/register').send({
      email,
      password: 'Client123!',
      firstName: 'Nour',
      lastName: 'Trabelsi',
      phone: '20111222',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe(email);
    expect(response.body.data.user.roles).toEqual(['customer']);
    expect(response.body.data.accessToken).toBeTruthy();
  });

  it('connecte le compte démo client', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'client@printi.tn',
      password: 'Client123!',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.user.roles).toContain('customer');

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${response.body.data.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('client@printi.tn');
  });

  it('refuse un mot de passe incorrect', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'client@printi.tn',
      password: 'wrong-password',
    });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('protège les routes authentifiées et staff', async () => {
    const anonymous = await request(app).get('/api/v1/auth/me');
    expect(anonymous.status).toBe(401);

    const customer = await request(app).post('/api/v1/auth/login').send({
      email: 'client@printi.tn',
      password: 'Client123!',
    });
    const forbidden = await request(app)
      .get('/api/v1/auth/staff-check')
      .set('Authorization', `Bearer ${customer.body.data.accessToken}`);
    expect(forbidden.status).toBe(403);

    const admin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@printi.tn',
      password: 'Admin123!',
    });
    const allowed = await request(app)
      .get('/api/v1/auth/staff-check')
      .set('Authorization', `Bearer ${admin.body.data.accessToken}`);
    expect(allowed.status).toBe(200);
  });

  it('réinitialise le mot de passe en mode démo', async () => {
    const forgot = await request(app).post('/api/v1/auth/forgot-password').send({
      email: 'client@printi.tn',
    });

    expect(forgot.status).toBe(200);
    expect(forgot.body.data.demoResetToken).toBeTruthy();

    const reset = await request(app).post('/api/v1/auth/reset-password').send({
      token: forgot.body.data.demoResetToken,
      password: 'Client123!',
    });

    expect(reset.status).toBe(200);
  });
});
