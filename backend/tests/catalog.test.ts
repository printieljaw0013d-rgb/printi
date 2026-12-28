import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('Catalogue API', () => {
  const app = createApp();

  it('liste les catégories visibles', async () => {
    const response = await request(app).get('/api/v1/categories');

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBeGreaterThanOrEqual(5);
    expect(response.body.data[0].slug).toBe('impression-3d');
  });

  it('filtre, trie et pagine les produits', async () => {
    const response = await request(app).get('/api/v1/products').query({
      category: 'nfc',
      sort: 'price-asc',
      limit: 2,
      page: 1,
    });

    expect(response.status).toBe(200);
    expect(response.body.data.items).toHaveLength(2);
    expect(response.body.data.items[0].priceMillimes).toBeLessThanOrEqual(
      response.body.data.items[1].priceMillimes,
    );
    expect(response.body.data.total).toBeGreaterThan(2);
  });

  it('recherche un produit par nom', async () => {
    const response = await request(app).get('/api/v1/products').query({ q: 'lune' });

    expect(response.status).toBe(200);
    expect(response.body.data.items[0].slug).toBe('lampe-lune-3d');
  });

  it('retourne une fiche produit complète', async () => {
    const response = await request(app).get('/api/v1/products/carte-nfc-personnalisee');

    expect(response.status).toBe(200);
    expect(response.body.data.priceMillimes).toBe(35000);
    expect(response.body.data.images.length).toBeGreaterThan(1);
    expect(response.body.data.customizationFields.map((field: { key: string }) => field.key)).toEqual([
      'color',
      'company_name',
      'target_url',
      'logo',
    ]);
    expect(response.body.data.similar.length).toBeGreaterThan(0);
  });

  it('recalcule le prix avec la personnalisation', async () => {
    const response = await request(app)
      .post('/api/v1/products/carte-nfc-personnalisee/quote')
      .send({
        quantity: 2,
        customizations: {
          color: 'orange',
          company_name: 'Printi',
          target_url: 'https://printi.tn',
          logo: 'logo.png',
        },
      });

    expect(response.status).toBe(200);
    expect(response.body.data.unitPriceMillimes).toBe(42000);
    expect(response.body.data.totalMillimes).toBe(84000);
  });

  it('refuse une personnalisation incomplète', async () => {
    const response = await request(app)
      .post('/api/v1/products/carte-nfc-personnalisee/quote')
      .send({
        quantity: 1,
        customizations: { color: 'noir' },
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('CUSTOMIZATION_REQUIRED');
  });

  it('rejette une requête invalide', async () => {
    const response = await request(app).get('/api/v1/products').query({ sort: 'unknown' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_QUERY');
  });
});
