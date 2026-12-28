import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);

describe('Devis sur mesure', () => {
  const app = createApp();

  it('crée une demande de devis avec un fichier PNG', async () => {
    const response = await request(app)
      .post('/api/v1/quotes')
      .field('firstName', 'Amira')
      .field('lastName', 'Ben Salah')
      .field('phone', '20123456')
      .field('email', 'amira@printi.tn')
      .field('governorateCode', 'tunis')
      .field('city', 'Tunis')
      .field('address', '12 rue de Marseille')
      .field('description', 'Support mural avec le logo du commerce.')
      .attach('files', png, 'logo.png');

    expect(response.status).toBe(201);
    expect(response.body.data.reference).toMatch(/^DV-2026-/);
    expect(response.body.data.status).toBe('new');
    expect(response.body.data.files).toHaveLength(1);
    expect(response.body.data.offer.priceMillimes).toBe(25000);
  });

  it('refuse un fichier dont le contenu ne correspond pas', async () => {
    const response = await request(app)
      .post('/api/v1/quotes')
      .field('firstName', 'Amira')
      .field('lastName', 'Ben Salah')
      .field('phone', '20123456')
      .field('email', 'amira@printi.tn')
      .field('governorateCode', 'tunis')
      .field('city', 'Tunis')
      .field('address', '12 rue de Marseille')
      .field('description', 'Support mural avec le logo du commerce.')
      .attach('files', Buffer.from('not-a-png'), 'logo.png');

    expect(response.status).toBe(400);
  });

  it('permet au client de suivre et d’accepter un devis', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'client@printi.tn',
      password: 'Client123!',
    });
    const token = login.body.data.accessToken as string;

    const list = await request(app).get('/api/v1/account/quotes').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.some((item: { reference: string }) => item.reference === 'DV-2026-DEMO')).toBe(true);

    const accepted = await request(app)
      .post('/api/v1/account/quotes/DV-2026-DEMO/accept')
      .set('Authorization', `Bearer ${token}`);
    expect(accepted.status).toBe(200);
    expect(accepted.body.data.status).toBe('accepted');
  });

  it('accepte un nom de fichier avec accents et permet de relire la photo', async () => {
    const created = await request(app)
      .post('/api/v1/quotes')
      .field('firstName', 'Amira')
      .field('lastName', 'Ben Salah')
      .field('phone', '20123456')
      .field('email', 'amira@printi.tn')
      .field('governorateCode', 'tunis')
      .field('city', 'Tunis')
      .field('address', '12 rue de Marseille')
      .field('description', 'Photo avec un nom accentué.')
      .attach('files', png, 'Carte NFC personnalisée.png');

    expect(created.status).toBe(201);
    expect(created.body.data.files[0].originalName).toBe('Carte NFC personnalisée.png');

    const file = await request(app).get(
      `/api/v1/quotes/${created.body.data.reference}/files/${created.body.data.files[0].id}`,
    );
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toContain('image/png');
  });

  it('permet de suivre une demande après envoi', async () => {
    const created = await request(app)
      .post('/api/v1/quotes')
      .field('firstName', 'Amira')
      .field('lastName', 'Ben Salah')
      .field('phone', '20123456')
      .field('email', 'amira@printi.tn')
      .field('governorateCode', 'tunis')
      .field('city', 'Tunis')
      .field('address', '12 rue de Marseille')
      .field('description', 'Je veux le même objet que sur la photo.')
      .attach('files', png, 'reference.png');

    const tracked = await request(app).get(`/api/v1/quotes/${created.body.data.reference}`);
    expect(tracked.status).toBe(200);
    expect(tracked.body.data.description).toBe('Je veux le même objet que sur la photo.');
  });

  it('permet à l’admin de supprimer une demande sur mesure', async () => {
    const created = await request(app)
      .post('/api/v1/quotes')
      .field('firstName', 'Amira')
      .field('lastName', 'Ben Salah')
      .field('phone', '20123456')
      .field('email', 'amira@printi.tn')
      .field('governorateCode', 'tunis')
      .field('city', 'Tunis')
      .field('address', '12 rue de Marseille')
      .field('description', 'Demande à supprimer.')
      .attach('files', png, 'reference.png');

    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@printi.tn',
      password: 'Admin123!',
    });
    const deleted = await request(app)
      .delete(`/api/v1/admin/quotes/${created.body.data.reference}`)
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(deleted.status).toBe(200);

    const missing = await request(app).get(`/api/v1/quotes/${created.body.data.reference}`);
    expect(missing.status).toBe(404);
  });
});
