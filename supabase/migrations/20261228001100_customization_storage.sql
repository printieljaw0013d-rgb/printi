INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'customization-files',
  'customization-files',
  true,
  4194304,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS customization_files_public_read ON storage.objects;
CREATE POLICY customization_files_public_read ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'customization-files');
