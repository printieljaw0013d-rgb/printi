import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const migrationsDir = path.join(rootDir, 'supabase', 'migrations');

const requiredTables = [
  'profiles',
  'roles',
  'user_roles',
  'permissions',
  'role_permissions',
  'addresses',
  'categories',
  'products',
  'product_images',
  'product_variants',
  'colors',
  'materials',
  'customization_fields',
  'customization_options',
  'carts',
  'cart_items',
  'favorites',
  'orders',
  'order_items',
  'order_item_customizations',
  'order_status_history',
  'payments',
  'stock_movements',
  'shipping_zones',
  'shipping_methods',
  'coupons',
  'coupon_usages',
  'quote_requests',
  'quote_files',
  'quotes',
  'reviews',
  'nfc_links',
  'nfc_scan_events',
  'banners',
  'faqs',
  'notifications',
  'site_settings',
  'audit_logs',
];

async function createStubbedDatabase() {
  const db = new PGlite();

  await db.exec(`
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE SCHEMA IF NOT EXISTS storage;
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE ROLE service_role;

    CREATE TABLE auth.users (
      id uuid PRIMARY KEY,
      email text,
      raw_user_meta_data jsonb DEFAULT '{}'::jsonb
    );

    CREATE OR REPLACE FUNCTION auth.uid()
    RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULL::uuid $$;

    CREATE TABLE storage.buckets (
      id text PRIMARY KEY,
      name text NOT NULL,
      public boolean NOT NULL DEFAULT false,
      file_size_limit bigint,
      allowed_mime_types text[],
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    );

    CREATE TABLE storage.objects (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      bucket_id text REFERENCES storage.buckets(id),
      name text,
      owner uuid
    );

    CREATE OR REPLACE FUNCTION storage.foldername(name text)
    RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
      SELECT string_to_array(name, '/');
    $$;

    ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
  `);

  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    const sql = await readFile(path.join(migrationsDir, file), 'utf8');
    await db.exec(sql);
  }

  await db.exec(await readFile(path.join(rootDir, 'supabase', 'seed.sql'), 'utf8'));
  await db.exec(await readFile(path.join(rootDir, 'supabase', 'seed.demo.sql'), 'utf8'));

  return db;
}

describe('supabase schema', () => {
  it('applique les migrations, active RLS et charge les seeds', async () => {
    const db = await createStubbedDatabase();

    const tables = await db.query<{ tablename: string }>(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
    );
    const tableNames = tables.rows.map((row) => row.tablename);

    for (const table of requiredTables) {
      expect(tableNames).toContain(table);
    }

    const rls = await db.query<{ relname: string; relrowsecurity: boolean }>(
      `SELECT c.relname, c.relrowsecurity
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public' AND c.relkind = 'r'`,
    );

    for (const table of requiredTables) {
      const row = rls.rows.find((item) => item.relname === table);
      expect(row?.relrowsecurity).toBe(true);
    }

    const zones = await db.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM public.shipping_zones',
    );
    const products = await db.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM public.products WHERE is_demo = true`,
    );
    const buckets = await db.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM storage.buckets',
    );
    const shippingCity = await db.query<{ is_nullable: string }>(
      `SELECT is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'shipping_city'`,
    );
    const featured = await db.query<{ slug: string; price_millimes: number }>(
      `SELECT slug, price_millimes FROM public.products WHERE slug IN (
        'lampe-lune-3d', 'carte-nfc-personnalisee', 'porte-cles-nfc',
        'vase-design-3d', 'support-telephone-3d', 'plaque-qr-nfc'
      ) ORDER BY slug`,
    );

    expect(Number(zones.rows[0]?.count)).toBe(24);
    expect(Number(products.rows[0]?.count)).toBeGreaterThanOrEqual(12);
    expect(Number(buckets.rows[0]?.count)).toBe(9);
    expect(shippingCity.rows[0]?.is_nullable).toBe('YES');
    expect(featured.rows).toEqual([
      { slug: 'carte-nfc-personnalisee', price_millimes: 35000 },
      { slug: 'lampe-lune-3d', price_millimes: 25000 },
      { slug: 'plaque-qr-nfc', price_millimes: 45000 },
      { slug: 'porte-cles-nfc', price_millimes: 15000 },
      { slug: 'support-telephone-3d', price_millimes: 19000 },
      { slug: 'vase-design-3d', price_millimes: 45000 },
    ]);

    await db.close();
  });
});
