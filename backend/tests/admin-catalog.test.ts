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

describe('Administration catalogue', () => {
  const app = createApp();

  it('refuse le catalogue admin sans rôle staff', async () => {
    const token = await login(app, 'client@printi.tn', 'Client123!');
    const response = await request(app).get('/api/v1/admin/products').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('gère catégories, produits, images et stocks', async () => {
    const token = await login(app, 'admin@printi.tn', 'Admin123!');
    const auth = { Authorization: `Bearer ${token}` };

    const listed = await request(app).get('/api/v1/admin/products').set(auth);
    expect(listed.status).toBe(200);
    expect(listed.body.data.total).toBeGreaterThanOrEqual(12);

    const category = await request(app)
      .post('/api/v1/admin/categories')
      .set(auth)
      .send({ slug: 'test-admin-cat', nameFr: 'Catégorie test', nameEn: 'Test category', isVisible: true });
    expect(category.status).toBe(201);

    const created = await request(app)
      .post('/api/v1/admin/products')
      .set(auth)
      .send({
        slug: 'produit-admin-test',
        sku: 'PJ-ADMIN-TEST',
        nameFr: 'Produit admin test',
        nameEn: 'Admin test product',
        shortDescriptionFr: 'Produit créé depuis l’administration.',
        shortDescriptionEn: 'Product created from admin.',
        descriptionFr: 'Description complète du produit admin test.',
        descriptionEn: 'Full description of the admin test product.',
        priceMillimes: 21000,
        categorySlug: 'decoration',
        stockQuantity: 4,
        variants: [{ sku: 'PJ-ADMIN-TEST-BLANC', colorSlug: 'blanc', priceMillimes: null, stockQuantity: 4 }],
        customizationFields: [
          {
            key: 'note',
            type: 'text',
            labelFr: 'Note',
            labelEn: 'Note',
            required: false,
            maxLength: 40,
            priceDeltaMillimes: 0,
            defaultValue: null,
            acceptedFileTypes: null,
            options: [],
          },
        ],
      });
    expect(created.status).toBe(201);
    expect(created.body.data.isPublished).toBe(false);

    const uploaded = await request(app)
      .post(`/api/v1/admin/products/${created.body.data.id}/images`)
      .set(auth)
      .attach('file', PNG, 'produit.png');
    expect(uploaded.status).toBe(200);
    expect(uploaded.body.data.images.length).toBe(1);

    const published = await request(app)
      .patch(`/api/v1/admin/products/${created.body.data.id}`)
      .set(auth)
      .send({
        slug: 'produit-admin-test',
        sku: 'PJ-ADMIN-TEST',
        nameFr: 'Produit admin test',
        nameEn: 'Admin test product',
        shortDescriptionFr: 'Produit créé depuis l’administration.',
        shortDescriptionEn: 'Product created from admin.',
        descriptionFr: 'Description complète du produit admin test.',
        descriptionEn: 'Full description of the admin test product.',
        priceMillimes: 21000,
        categorySlug: 'decoration',
        stockQuantity: 4,
        isPublished: true,
      });
    expect(published.status).toBe(200);
    expect(published.body.data.isPublished).toBe(true);

    const publicProduct = await request(app).get('/api/v1/products/produit-admin-test');
    expect(publicProduct.status).toBe(200);
    expect(publicProduct.body.data.priceMillimes).toBe(21000);

    const stock = await request(app)
      .patch(`/api/v1/admin/stocks/${created.body.data.id}`)
      .set(auth)
      .send({ stockQuantity: 9 });
    expect(stock.status).toBe(200);
    expect(stock.body.data.stockQuantity).toBe(9);

    const archived = await request(app).delete(`/api/v1/admin/products/${created.body.data.id}`).set(auth);
    expect(archived.status).toBe(200);
    const missing = await request(app).get('/api/v1/products/produit-admin-test');
    expect(missing.status).toBe(404);
  });
});
