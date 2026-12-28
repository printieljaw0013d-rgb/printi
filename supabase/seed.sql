-- Reference data required in every environment.
-- Demo catalog and fake orders live in seed.demo.sql and must not be loaded in production.

INSERT INTO public.roles (code, name_fr, name_en) VALUES
  ('super_admin', 'Super Admin', 'Super Admin'),
  ('admin', 'Administrateur', 'Administrator'),
  ('employee', 'Employé', 'Employee'),
  ('customer', 'Client', 'Customer')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.permissions (code, description) VALUES
  ('dashboard.read', 'Consulter le tableau de bord'),
  ('orders.read', 'Consulter les commandes'),
  ('orders.write', 'Modifier les commandes'),
  ('products.read', 'Consulter les produits'),
  ('products.write', 'Gérer les produits'),
  ('categories.write', 'Gérer les catégories'),
  ('stocks.write', 'Gérer les stocks'),
  ('customers.read', 'Consulter les clients'),
  ('customers.write', 'Gérer les clients'),
  ('quotes.read', 'Consulter les devis'),
  ('quotes.write', 'Gérer les devis'),
  ('nfc.write', 'Gérer les liens et travaux NFC'),
  ('promotions.write', 'Gérer les promotions'),
  ('reviews.write', 'Modérer les avis'),
  ('shipping.write', 'Gérer la livraison'),
  ('content.write', 'Gérer le contenu'),
  ('stats.read', 'Consulter les statistiques'),
  ('users.read', 'Consulter les utilisateurs'),
  ('users.write', 'Gérer les rôles et accès'),
  ('settings.write', 'Modifier les paramètres'),
  ('payments.read', 'Consulter les paiements'),
  ('audit.read', 'Consulter le journal d''audit'),
  ('export.csv', 'Exporter des données CSV')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.code = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.code <> 'users.write'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.code IN (
  'dashboard.read', 'orders.read', 'orders.write', 'products.read',
  'stocks.write', 'quotes.read', 'quotes.write', 'nfc.write', 'reviews.write'
)
WHERE r.code = 'employee'
ON CONFLICT DO NOTHING;

INSERT INTO public.shipping_zones (
  governorate_code, name_fr, name_en, fee_millimes, free_shipping_threshold_millimes, estimated_days
) VALUES
  ('tunis', 'Tunis', 'Tunis', 7000, 150000, 1),
  ('ariana', 'Ariana', 'Ariana', 7000, 150000, 1),
  ('ben_arous', 'Ben Arous', 'Ben Arous', 7000, 150000, 1),
  ('manouba', 'Manouba', 'Manouba', 7000, 150000, 2),
  ('nabeul', 'Nabeul', 'Nabeul', 8000, 150000, 2),
  ('zaghouan', 'Zaghouan', 'Zaghouan', 8000, 150000, 2),
  ('bizerte', 'Bizerte', 'Bizerte', 8000, 150000, 2),
  ('beja', 'Béja', 'Beja', 9000, 180000, 3),
  ('jendouba', 'Jendouba', 'Jendouba', 9000, 180000, 3),
  ('kef', 'Le Kef', 'Kef', 9000, 180000, 3),
  ('siliana', 'Siliana', 'Siliana', 9000, 180000, 3),
  ('sousse', 'Sousse', 'Sousse', 8000, 150000, 2),
  ('monastir', 'Monastir', 'Monastir', 8000, 150000, 2),
  ('mahdia', 'Mahdia', 'Mahdia', 8000, 150000, 2),
  ('sfax', 'Sfax', 'Sfax', 8000, 150000, 2),
  ('kairouan', 'Kairouan', 'Kairouan', 9000, 180000, 3),
  ('kasserine', 'Kasserine', 'Kasserine', 9000, 180000, 3),
  ('sidi_bouzid', 'Sidi Bouzid', 'Sidi Bouzid', 9000, 180000, 3),
  ('gabes', 'Gabès', 'Gabes', 10000, 200000, 3),
  ('medenine', 'Médenine', 'Medenine', 10000, 200000, 3),
  ('tataouine', 'Tataouine', 'Tataouine', 10000, 200000, 4),
  ('gafsa', 'Gafsa', 'Gafsa', 10000, 200000, 3),
  ('tozeur', 'Tozeur', 'Tozeur', 10000, 200000, 4),
  ('kebili', 'Kébili', 'Kebili', 10000, 200000, 4)
ON CONFLICT (governorate_code) DO NOTHING;

INSERT INTO public.shipping_methods (code, name_fr, name_en) VALUES
  ('standard', 'Livraison standard', 'Standard delivery')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.site_settings (key, value, is_public) VALUES
  ('store_name', '"Printi_el_Jaw"'::jsonb, true),
  ('currency', '"TND"'::jsonb, true),
  ('timezone', '"Africa/Tunis"'::jsonb, true),
  ('default_locale', '"fr"'::jsonb, true),
  ('supported_locales', '["fr", "en"]'::jsonb, true),
  ('whatsapp_number', '""'::jsonb, true),
  ('contact_email', '"printieljaw0013d@gmail.com"'::jsonb, true),
  ('contactPhone', '""'::jsonb, true),
  ('whatsapp', '""'::jsonb, true),
  ('contactEmail', '"printieljaw0013d@gmail.com"'::jsonb, true),
  ('customPrintPriceMillimes', '25000'::jsonb, true),
  ('demo_data_enabled', 'false'::jsonb, false)
ON CONFLICT (key) DO NOTHING;
