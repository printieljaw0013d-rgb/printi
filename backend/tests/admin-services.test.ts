import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { setDemoStock } from '../src/modules/catalog/demo-inventory.js';
import { placeOrder } from '../src/modules/commerce/commerce.service.js';

async function login(app: ReturnType<typeof createApp>, email: string, password: string) {
  const response = await request(app).post('/api/v1/auth/login').send({ email, password });
  return response.body.data.accessToken as string;
}

describe('Administration des services et du contenu', () => {
  const app = createApp();

  it('refuse les devis admin sans rôle staff', async () => {
    const token = await login(app, 'client@printi.tn', 'Client123!');
    const response = await request(app).get('/api/v1/admin/quotes').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('gère devis, NFC, avis, contenu, utilisateurs et notifications', async () => {
    const token = await login(app, 'admin@printi.tn', 'Admin123!');
    const auth = { Authorization: `Bearer ${token}` };

    const quotes = await request(app).get('/api/v1/admin/quotes').set(auth);
    expect(quotes.status).toBe(200);
    expect(quotes.body.data.some((item: { reference: string }) => item.reference === 'DV-2026-DEMO')).toBe(true);

    const updated = await request(app)
      .patch('/api/v1/admin/quotes/DV-2026-DEMO')
      .set(auth)
      .send({ priceMillimes: 76000, delayDays: 6, adminComment: 'Délai confirmé', status: 'quote_sent' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.offer.priceMillimes).toBe(76000);

    const pdf = await request(app).get('/api/v1/admin/quotes/DV-2026-DEMO/pdf').set(auth);
    expect(pdf.status).toBe(200);
    expect(pdf.body.subarray(0, 4).toString()).toBe('%PDF');

    const jobs = await request(app).get('/api/v1/admin/nfc/jobs').set(auth);
    expect(jobs.body.data.length).toBeGreaterThanOrEqual(2);

    const programmed = await request(app)
      .patch('/api/v1/admin/nfc/jobs/nfc-job-a001')
      .set(auth)
      .send({ status: 'programmed', linkToProgram: 'https://printi-el-jaw.tn' });
    expect(programmed.body.data.status).toBe('programmed');

    const created = await request(app)
      .post('/api/v1/admin/nfc/links')
      .set(auth)
      .send({ destinationUrl: 'https://printi-el-jaw.tn/boutique' });
    expect(created.status).toBe(201);
    expect(created.body.data.qrSvg).toContain('<svg');

    const scan = await request(app).get('/api/v1/n/PRINTI01');
    expect(scan.status).toBe(200);
    expect(scan.body.data.destinationUrl).toBe('https://printi-el-jaw.tn');

    const reviews = await request(app).get('/api/v1/admin/reviews').set(auth);
    expect(reviews.body.data[0].status).toBe('pending');
    const published = await request(app)
      .patch(`/api/v1/admin/reviews/${reviews.body.data[0].id}`)
      .set(auth)
      .send({ status: 'published' });
    expect(published.body.data.status).toBe('published');

    const content = await request(app).get('/api/v1/content');
    expect(content.status).toBe(200);
    expect(content.body.data.faqs.length).toBeGreaterThanOrEqual(3);

    const settings = await request(app)
      .patch('/api/v1/admin/settings')
      .set(auth)
      .send({
        shopName: 'Printi_el_Jaw',
        contactEmail: 'contact@printi-el-jaw.tn',
        contactPhone: '+21622111222',
        whatsapp: '21622111222',
        customPrintPriceMillimes: 25000,
      });
    expect(settings.body.data.contactPhone).toBe('+21622111222');

    const users = await request(app).get('/api/v1/admin/users').set(auth);
    expect(users.body.data.length).toBeGreaterThanOrEqual(2);

    const notes = await request(app).get('/api/v1/admin/notifications').set(auth);
    expect(notes.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('n’accepte qu’une commande lorsque le dernier article est disputé', async () => {
    setDemoStock('demo-lampe-lune-3d', 1);
    const customer = {
      firstName: 'Test',
      lastName: 'Stock',
      phone: '20111222',
      governorateCode: 'tunis',
      city: 'Tunis',
      address: '1 rue du Stock',
    };

    const results = await Promise.allSettled([
      placeOrder({
        items: [{ slug: 'lampe-lune-3d', quantity: 1 }],
        customer,
        idempotencyKey: 'concurrent-a',
      }),
      placeOrder({
        items: [{ slug: 'lampe-lune-3d', quantity: 1 }],
        customer,
        idempotencyKey: 'concurrent-b',
      }),
    ]);

    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    const rejected = results.filter((result) => result.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    setDemoStock('demo-lampe-lune-3d', 18);
  });
});
