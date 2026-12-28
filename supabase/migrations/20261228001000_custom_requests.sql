ALTER TABLE public.quote_requests
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS address text;

INSERT INTO public.site_settings (key, value, is_public)
VALUES ('customPrintPriceMillimes', '25000'::jsonb, true)
ON CONFLICT (key) DO NOTHING;

UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'quote-files';
