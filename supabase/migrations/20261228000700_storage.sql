-- Storage buckets and access rules.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('category-images', 'category-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('banners', 'banners', true, 8388608, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('customer-logos', 'customer-logos', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/svg+xml']),
  ('custom-3d-files', 'custom-3d-files', false, 52428800, ARRAY['model/stl', 'model/obj', 'application/sla', 'application/octet-stream']),
  ('quote-files', 'quote-files', false, 52428800, ARRAY['model/stl', 'model/obj', 'image/jpeg', 'image/png', 'application/pdf', 'application/octet-stream']),
  ('avatars', 'avatars', false, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', false, 10485760, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY product_images_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY category_images_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'category-images');

CREATE POLICY banners_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'banners');

CREATE POLICY product_images_staff_write ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'product-images' AND public.has_permission('products.write'))
  WITH CHECK (bucket_id = 'product-images' AND public.has_permission('products.write'));

CREATE POLICY category_images_staff_write ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'category-images' AND public.has_permission('categories.write'))
  WITH CHECK (bucket_id = 'category-images' AND public.has_permission('categories.write'));

CREATE POLICY banners_staff_write ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'banners' AND public.has_permission('content.write'))
  WITH CHECK (bucket_id = 'banners' AND public.has_permission('content.write'));

CREATE POLICY avatars_owner_all ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY customer_logos_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'customer-logos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY customer_logos_owner_read ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'customer-logos'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_permission('orders.read')
    )
  );

CREATE POLICY custom_3d_files_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'custom-3d-files' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY quote_files_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'quote-files' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY private_files_staff_read ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN ('custom-3d-files', 'quote-files', 'documents', 'customer-logos')
    AND public.is_staff()
  );
