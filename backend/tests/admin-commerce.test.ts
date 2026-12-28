import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function login(app: ReturnType<typeof createApp>, email: string, password: string) {
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  return response.body.data.accessToken as string;
}

describe('Administration commerciale', () => {
  const app = createApp();

  it('refuse les commandes admin sans rôle staff', async () => {
    const token = await login(app, 'client@printi.tn', 'Client123!');
    const response = await request(app).get('/api/v1/admin/orders').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('gère commandes, paiement, stock, clients, promotions et livraison', async () => {
    const token = await login(app, 'admin@printi.tn', 'Admin123!');
    const auth = { Authorization: `Bearer ${token}` };

    const listed = await request(app).get('/api/v1/admin/orders').set(auth);
    expect(listed.status).toBe(200);
    expect(listed.body.data.total).toBeGreaterThanOrEqual(4);

    const detail = await request(app).get('/api/v1/admin/orders/PJ-2026-A001').set(auth);
    expect(detail.status).toBe(200);
    expect(detail.body.data.customer.phone).toBe('+21622333444');

    const confirmed = await request(app)
      .patch('/api/v1/admin/orders/PJ-2026-A001/status')
      .set(auth)
      .send({ status: 'confirmed' });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.data.status).toBe('confirmed');
    expect(confirmed.body.data.history.length).toBeGreaterThan(1);

    const paid = await request(app)
      .patch('/api/v1/admin/orders/PJ-2026-A001/payment')
      .set(auth)
      .send({ paymentStatus: 'paid' });
    expect(paid.body.data.paymentStatus).toBe('paid');

    const cancelled = await request(app)
      .patch('/api/v1/admin/orders/PJ-2026-A001/status')
      .set(auth)
      .send({ status: 'cancelled' });
    expect(cancelled.body.data.stockRestored).toBe(true);

    const cancelledAgain = await request(app)
      .patch('/api/v1/admin/orders/PJ-2026-A001/status')
      .set(auth)
      .send({ status: 'returned' });
    expect(cancelledAgain.body.data.stockRestored).toBe(true);

    const pdf = await request(app).get('/api/v1/admin/orders/PJ-2026-A002/pdf').set(auth);
    expect(pdf.status).toBe(200);
    expect(pdf.headers['content-type']).toContain('application/pdf');
    expect(pdf.body.subarray(0, 4).toString()).toBe('%PDF');

    const customers = await request(app).get('/api/v1/admin/customers').set(auth);
    expect(customers.status).toBe(200);
    expect(customers.body.data.length).toBeGreaterThanOrEqual(4);

    const csv = await request(app).get('/api/v1/admin/customers/export').set(auth);
    expect(csv.status).toBe(200);
    expect(csv.text).toContain('telephone');

    const coupon = await request(app)
      .post('/api/v1/admin/promotions')
      .set(auth)
      .send({ code: 'TESTADMIN', discountType: 'percent', discountValue: 5, minAmountMillimes: 0, isActive: true });
    expect(coupon.status).toBe(201);

    const deleted = await request(app).delete(`/api/v1/admin/promotions/${coupon.body.data.id}`).set(auth);
    expect(deleted.status).toBe(204);

    const shipping = await request(app)
      .patch('/api/v1/admin/shipping/tunis')
      .set(auth)
      .send({ feeMillimes: 7500, freeShippingThresholdMillimes: 150000, estimatedDays: 1 });
    expect(shipping.status).toBe(200);
    expect(shipping.body.data.feeMillimes).toBe(7500);

    const deletedOrder = await request(app).delete('/api/v1/admin/orders/PJ-2026-A002').set(auth);
    expect(deletedOrder.status).toBe(200);
    const missing = await request(app).get('/api/v1/admin/orders/PJ-2026-A002').set(auth);
    expect(missing.status).toBe(404);
  });

  it('accepte une photo de référence client', async () => {
    const uploaded = await request(app).post('/api/v1/customization-files').attach('file', PNG, 'reference.png');
    expect(uploaded.status).toBe(201);
    expect(uploaded.body.data.url).toMatch(/^\/uploads\/customizations\//);
  });
});
