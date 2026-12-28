-- Demonstration data only. Never load this file in production.
-- All commercial rows are flagged with is_demo = true.

INSERT INTO public.colors (slug, name_fr, name_en, hex) VALUES
  ('noir', 'Noir', 'Black', '#111111'),
  ('blanc', 'Blanc', 'White', '#FFFFFF'),
  ('bleu-marine', 'Bleu marine', 'Navy', '#031D35'),
  ('orange', 'Orange', 'Orange', '#FF7900'),
  ('rouge', 'Rouge', 'Red', '#DC2626'),
  ('vert', 'Vert', 'Green', '#16A34A'),
  ('violet', 'Violet', 'Purple', '#7C3AED')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.materials (slug, name_fr, name_en) VALUES
  ('pla', 'PLA', 'PLA'),
  ('petg', 'PETG', 'PETG'),
  ('nfc', 'Support NFC', 'NFC substrate')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.categories (slug, name_fr, name_en, description_fr, description_en, icon, sort_order, is_demo) VALUES
  ('impression-3d', 'Impression 3D', '3D printing', 'Objets utiles, déco et cadeaux imprimés en 3D.', 'Useful objects, decor and gifts printed in 3D.', 'box', 1, true),
  ('cartes-nfc', 'Cartes NFC', 'NFC cards', 'Cartes de visite connectées et personnalisables.', 'Connected and customizable business cards.', 'nfc', 2, true),
  ('porte-cles-nfc', 'Porte-clés NFC', 'NFC keychains', 'Porte-clés connectés, pratiques et élégants.', 'Connected, practical and elegant keychains.', 'key', 3, true),
  ('decoration', 'Décoration', 'Decoration', 'Objets décoratifs imprimés en 3D.', 'Decorative objects printed in 3D.', 'lamp', 4, true),
  ('sur-mesure', 'Sur mesure', 'Custom made', 'Fabrication selon votre projet.', 'Manufacturing based on your project.', 'ruler', 5, true),
  ('plaques-nfc', 'Plaques QR/NFC', 'QR/NFC plaques', 'Plaques d''accès rapide à vos liens.', 'Quick-access plaques for your links.', 'qr', 6, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  category_id, sku, slug, name_fr, name_en, short_description_fr, short_description_en,
  description_fr, description_en, price_millimes, stock_quantity, is_customizable,
  is_featured, is_new, is_published, is_demo
)
SELECT c.id, v.sku, v.slug, v.name_fr, v.name_en, v.short_fr, v.short_en, v.desc_fr, v.desc_en,
       v.price, v.stock, v.customizable, v.featured, v.is_new, true, true
FROM (
  VALUES
    ('decoration', 'PJ-LUNE-3D', 'lampe-lune-3d', 'Lampe Lune 3D', '3D Moon Lamp', 'Lampe décorative imprimée en 3D (Ø 15 cm).', 'Decorative 3D printed lamp (Ø 15 cm).', 'Lampe lune imprimée en 3D, idéale pour une chambre ou un bureau.', '3D printed moon lamp for a bedroom or office.', 25000, 18, false, true, false),
    ('cartes-nfc', 'PJ-CARTE-NFC', 'carte-nfc-personnalisee', 'Carte NFC personnalisée', 'Custom NFC card', 'Partagez vos coordonnées en un geste.', 'Share your details in one tap.', 'Carte NFC élégante pour partager contacts, réseaux et site web.', 'Elegant NFC card to share contacts, socials and website.', 35000, 40, true, true, false),
    ('porte-cles-nfc', 'PJ-KEY-NFC', 'porte-cles-nfc', 'Porte-clés NFC', 'NFC keychain', 'Connecté, robuste et personnalisable.', 'Connected, sturdy and customizable.', 'Porte-clés NFC personnalisé aux couleurs Printi_el_Jaw.', 'Custom NFC keychain in Printi_el_Jaw colors.', 15000, 55, true, true, false),
    ('decoration', 'PJ-VASE-3D', 'vase-design-3d', 'Vase design 3D', '3D design vase', 'Vase décoratif imprimé en 3D (H 20 cm).', 'Decorative 3D printed vase (H 20 cm).', 'Vase orange au motif géométrique, imprimé en 3D.', 'Orange vase with a geometric pattern, 3D printed.', 45000, 12, false, true, true),
    ('impression-3d', 'PJ-STAND-3D', 'support-telephone-3d', 'Support téléphone 3D', '3D phone stand', 'Support pratique et élégant pour smartphone.', 'Practical and elegant smartphone stand.', 'Support de téléphone imprimé en 3D, stable et compact.', 'Compact and stable 3D printed phone stand.', 19000, 22, false, false, true),
    ('plaques-nfc', 'PJ-PLAQUE-NFC', 'plaque-qr-nfc', 'Plaque QR/NFC', 'QR/NFC plaque', 'Un accès rapide à vos infos, liens ou services.', 'Quick access to your info, links or services.', 'Plaque QR et NFC pour comptoir, bureau ou vitrine.', 'QR and NFC plaque for counters, desks or windows.', 45000, 16, true, false, true),
    ('impression-3d', 'PJ-CHAT-3D', 'figurine-chat-3d', 'Figurine chat 3D', '3D cat figurine', 'Objet déco imprimé en 3D.', '3D printed decorative object.', 'Figurine chat orange, impression 3D locale.', 'Orange cat figurine, locally 3D printed.', 22000, 9, false, false, true),
    ('decoration', 'PJ-POT-3D', 'pot-geometrique-3d', 'Pot géométrique 3D', '3D geometric pot', 'Pot décoratif pour plante.', 'Decorative plant pot.', 'Pot imprimé en 3D au motif losange.', '3D printed pot with a diamond pattern.', 28000, 7, false, false, false),
    ('cartes-nfc', 'PJ-CARTE-NFC-PRO', 'carte-nfc-pro', 'Carte NFC Pro', 'NFC Pro card', 'Finition premium pour professionnels.', 'Premium finish for professionals.', 'Carte NFC premium avec logo et lien programmable.', 'Premium NFC card with logo and programmable link.', 49000, 14, true, false, true),
    ('porte-cles-nfc', 'PJ-KEY-NFC-MINI', 'porte-cles-nfc-mini', 'Porte-clés NFC mini', 'Mini NFC keychain', 'Format compact pour trousseau.', 'Compact format for a key ring.', 'Mini porte-clés NFC personnalisable.', 'Customizable mini NFC keychain.', 12000, 30, true, false, false),
    ('impression-3d', 'PJ-ORGANISEUR', 'organiseur-bureau-3d', 'Organiseur bureau 3D', '3D desk organizer', 'Rangement de bureau personnalisable.', 'Customizable desk storage.', 'Organiseur imprimé en 3D pour stylos et cartes.', '3D printed organizer for pens and cards.', 32000, 11, true, false, true),
    ('plaques-nfc', 'PJ-PLAQUE-WIFI', 'plaque-wifi-nfc', 'Plaque WiFi NFC', 'NFC WiFi plaque', 'Partage du WiFi en un contact.', 'Share WiFi in one tap.', 'Plaque NFC pour partager l''accès WiFi d''un commerce.', 'NFC plaque to share a shop WiFi access.', 39000, 8, true, false, false)
) AS v(category_slug, sku, slug, name_fr, name_en, short_fr, short_en, desc_fr, desc_en, price, stock, customizable, featured, is_new)
JOIN public.categories c ON c.slug = v.category_slug
ON CONFLICT (sku) DO NOTHING;

INSERT INTO public.product_images (product_id, storage_path, alt_fr, alt_en, sort_order, is_primary)
SELECT p.id, '/images/' || p.slug || '.jpg', p.name_fr, p.name_en, 0, true
FROM public.products p
WHERE p.is_demo = true
  AND NOT EXISTS (
    SELECT 1 FROM public.product_images i WHERE i.product_id = p.id AND i.is_primary
  );

INSERT INTO public.product_variants (product_id, sku, color_id, material_id, stock_quantity)
SELECT p.id, p.sku || '-NOIR', c.id, m.id, p.stock_quantity
FROM public.products p
JOIN public.colors c ON c.slug = 'noir'
JOIN public.materials m ON m.slug = CASE WHEN p.sku LIKE '%NFC%' THEN 'nfc' ELSE 'pla' END
WHERE p.is_demo = true
ON CONFLICT (sku) DO NOTHING;

INSERT INTO public.customization_fields (
  product_id, field_key, field_type, label_fr, label_en, is_required, max_length, sort_order, accepted_file_types
)
SELECT p.id, f.field_key, f.field_type, f.label_fr, f.label_en, f.is_required, f.max_length, f.sort_order, f.accepted
FROM public.products p
JOIN (
  VALUES
    ('carte-nfc-personnalisee', 'color', 'color', 'Couleur', 'Color', true, NULL, 1, NULL),
    ('carte-nfc-personnalisee', 'company_name', 'text', 'Votre nom ou entreprise', 'Your name or company', true, 80, 2, NULL),
    ('carte-nfc-personnalisee', 'target_url', 'url', 'Lien à programmer', 'Link to program', true, 300, 3, NULL),
    ('carte-nfc-personnalisee', 'logo', 'file', 'Importer votre logo', 'Upload your logo', false, NULL, 4, ARRAY['image/png', 'image/jpeg', 'image/svg+xml'])
) AS f(slug, field_key, field_type, label_fr, label_en, is_required, max_length, sort_order, accepted)
  ON p.slug = f.slug
ON CONFLICT (product_id, field_key) DO NOTHING;

INSERT INTO public.customization_options (field_id, value, label_fr, label_en, sort_order)
SELECT f.id, o.value, o.label_fr, o.label_en, o.sort_order
FROM public.customization_fields f
JOIN public.products p ON p.id = f.product_id
JOIN (
  VALUES
    ('noir', 'Noir', 'Black', 1),
    ('blanc', 'Blanc', 'White', 2),
    ('bleu-marine', 'Bleu marine', 'Navy', 3),
    ('orange', 'Orange', 'Orange', 4)
) AS o(value, label_fr, label_en, sort_order) ON true
WHERE p.slug = 'carte-nfc-personnalisee' AND f.field_key = 'color'
ON CONFLICT (field_id, value) DO NOTHING;

INSERT INTO public.coupons (code, discount_type, discount_value, min_amount_millimes, usage_limit, per_customer_limit, is_demo)
VALUES ('BIENVENUE10', 'percent', 10, 30000, 100, 1, true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.banners (
  title_fr, title_en, subtitle_fr, subtitle_en, image_path,
  cta_primary_label_fr, cta_primary_label_en, cta_primary_href,
  cta_secondary_label_fr, cta_secondary_label_en, cta_secondary_href, is_demo
)
SELECT
  'De l''idée à l''objet.',
  'From idea to object.',
  'Impression 3D et objets NFC personnalisés en Tunisie.',
  '3D printing and custom NFC objects in Tunisia.',
  '/demo/hero.jpg',
  'Découvrir la boutique',
  'Discover the shop',
  '/boutique',
  'Créer mon projet',
  'Create my project',
  '/sur-mesure',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.banners WHERE is_demo = true);

INSERT INTO public.faqs (question_fr, question_en, answer_fr, answer_en, sort_order, is_demo)
SELECT * FROM (
  VALUES
    ('Livrez-vous dans toute la Tunisie ?', 'Do you deliver across Tunisia?', 'Oui, la livraison est disponible dans les 24 gouvernorats.', 'Yes, delivery is available in all 24 governorates.', 1, true),
    ('Puis-je payer à la livraison ?', 'Can I pay on delivery?', 'Oui, le paiement à la livraison est le mode proposé actuellement.', 'Yes, cash on delivery is the current payment method.', 2, true)
) AS f(question_fr, question_en, answer_fr, answer_en, sort_order, is_demo)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs WHERE is_demo = true);

INSERT INTO public.quote_requests (
  status, first_name, last_name, phone, email, governorate_code, project_name, description,
  dimensions, material_slug, color_slug, quantity, budget_millimes, is_demo
)
SELECT 'new', 'Amira', 'Ben Salah', '+21620111222', 'amira.demo@example.tn', 'tunis',
       'Support mural logo', 'Je souhaite un support mural avec le logo de mon commerce.',
       '20x12x4 cm', 'pla', 'orange', 2, 80000, true
WHERE NOT EXISTS (SELECT 1 FROM public.quote_requests WHERE is_demo = true);

INSERT INTO public.orders (
  reference, idempotency_key, status, payment_status,
  customer_first_name, customer_last_name, customer_phone, customer_email,
  shipping_governorate_code, shipping_city, shipping_address,
  subtotal_millimes, shipping_millimes, total_millimes, is_demo
)
SELECT 'PJ-DEMO-0001', 'demo-order-0001', 'delivered', 'paid',
       'Sami', 'Trabelsi', '+21622333444', 'sami.demo@example.tn',
       'sousse', 'Sousse', '12 rue de la République',
       35000, 8000, 43000, true
WHERE NOT EXISTS (SELECT 1 FROM public.orders WHERE reference = 'PJ-DEMO-0001');

INSERT INTO public.order_items (
  order_id, product_id, product_name_fr, product_name_en, sku, image_path, quantity, unit_price_millimes, line_total_millimes
)
SELECT o.id, p.id, p.name_fr, p.name_en, p.sku, '/demo/carte-nfc-personnalisee.jpg', 1, 35000, 35000
FROM public.orders o
JOIN public.products p ON p.slug = 'carte-nfc-personnalisee'
WHERE o.reference = 'PJ-DEMO-0001'
  AND NOT EXISTS (SELECT 1 FROM public.order_items i WHERE i.order_id = o.id);

INSERT INTO public.payments (order_id, method, status, amount_millimes, collected_at)
SELECT o.id, 'cash_on_delivery', 'paid', o.total_millimes, timezone('utc', now())
FROM public.orders o
WHERE o.reference = 'PJ-DEMO-0001'
  AND NOT EXISTS (SELECT 1 FROM public.payments p WHERE p.order_id = o.id);

UPDATE public.site_settings
SET value = 'true'::jsonb
WHERE key = 'demo_data_enabled';
