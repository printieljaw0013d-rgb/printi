import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('Panier et commandes', () => {
  const app = createApp();

  it('liste les 24 gouvernorats', async () => {
    const response = await request(app).get('/api/v1/shipping-zones');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(24);
  });

  it('recalcule le panier avec livraison et coupon', async () => {
    const response = await request(app)
      .post('/api/v1/cart/quote')
      .send({
        items: [{ slug: 'lampe-lune-3d', quantity: 2, colorSlug: 'blanc', customizations: { color: 'blanc' } }],
        couponCode: 'BIENVENUE10',
        governorateCode: 'tunis',
      });

    expect(response.status).toBe(200);
    expect(response.body.data.subtotalMillimes).toBe(50000);
    expect(response.body.data.discountMillimes).toBe(5000);
    expect(response.body.data.shippingMillimes).toBe(7000);
    expect(response.body.data.totalMillimes).toBe(52000);
  });

  it('crée une commande en paiement à la livraison', async () => {
    const payload = {
      idempotencyKey: `test-${Date.now()}`,
      items: [{ slug: 'support-telephone-3d', quantity: 1, colorSlug: 'noir', customizations: { color: 'noir' } }],
      customer: {
        firstName: 'Amira',
        lastName: 'Ben Salah',
        phone: '20123456',
        governorateCode: 'sfax',
        address: 'Rue de la République',
        note: 'Appeler avant livraison',
      },
    };

    const created = await request(app).post('/api/v1/orders').send(payload);
    expect(created.status).toBe(201);
    expect(created.body.data.paymentMethod).toBe('cash_on_delivery');
    expect(created.body.data.customer.phone).toBe('+21620123456');
    expect(created.body.data.customer.city).toBeUndefined();
    expect(created.body.data.reference).toMatch(/^PJ-2026-/);

    const again = await request(app).post('/api/v1/orders').send(payload);
    expect(again.status).toBe(201);
    expect(again.body.data.reference).toBe(created.body.data.reference);

    const fetched = await request(app).get(`/api/v1/orders/${created.body.data.reference}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.customer.note).toBe('Appeler avant livraison');
  });
});
