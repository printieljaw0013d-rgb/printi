import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

async function loginClient(app: ReturnType<typeof createApp>) {
  const response = await request(app).post('/api/v1/auth/login').send({
    email: 'client@printi.tn',
    password: 'Client123!',
  });
  return response.body.data.accessToken as string;
}

describe('Espace client', () => {
  const app = createApp();

  it('refuse l’espace client sans session', async () => {
    const response = await request(app).get('/api/v1/account/orders');
    expect(response.status).toBe(401);
  });

  it('met à jour le profil et enregistre une adresse', async () => {
    const token = await loginClient(app);
    const profile = await request(app)
      .patch('/api/v1/account/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ firstName: 'Amira', lastName: 'Ben Salah', phone: '20123456' });

    expect(profile.status).toBe(200);
    expect(profile.body.data.phone).toBe('+21620123456');

    const address = await request(app)
      .post('/api/v1/account/addresses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        label: 'Domicile',
        firstName: 'Amira',
        lastName: 'Ben Salah',
        phone: '20123456',
        governorateCode: 'tunis',
        city: 'Tunis',
        addressLine: '10 rue de Marseille',
        isDefault: true,
      });

    expect(address.status).toBe(201);
    expect(address.body.data.isDefault).toBe(true);
  });

  it('liste la commande livrée et accepte un avis', async () => {
    const token = await loginClient(app);
    const orders = await request(app).get('/api/v1/account/orders').set('Authorization', `Bearer ${token}`);
    expect(orders.status).toBe(200);
    expect(orders.body.data.some((order: { reference: string }) => order.reference === 'PJ-2026-DEMO')).toBe(true);

    const detail = await request(app)
      .get('/api/v1/account/orders/PJ-2026-DEMO')
      .set('Authorization', `Bearer ${token}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.status).toBe('delivered');
    expect(detail.body.data.history.length).toBeGreaterThan(1);

    const review = await request(app)
      .post('/api/v1/account/reviews')
      .set('Authorization', `Bearer ${token}`)
      .send({
        orderReference: 'PJ-2026-DEMO',
        productSlug: 'lampe-lune-3d',
        rating: 5,
        comment: 'Très belle lampe',
      });
    expect(review.status).toBe(201);
    expect(review.body.data.status).toBe('pending');
  });
});
