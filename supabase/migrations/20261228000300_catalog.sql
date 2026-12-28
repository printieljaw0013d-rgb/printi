-- Catalog, variants, stock thresholds and dynamic customization.

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  description_fr text,
  description_en text,
  image_path text,
  icon text,
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  is_archived boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.colors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  hex text NOT NULL CHECK (hex ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  subcategory_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  sku text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  short_description_fr text,
  short_description_en text,
  description_fr text,
  description_en text,
  price_millimes integer NOT NULL CHECK (price_millimes >= 0),
  promo_price_millimes integer CHECK (promo_price_millimes IS NULL OR promo_price_millimes >= 0),
  cost_millimes integer CHECK (cost_millimes IS NULL OR cost_millimes >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold integer NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  weight_grams integer CHECK (weight_grams IS NULL OR weight_grams >= 0),
  length_mm integer,
  width_mm integer,
  height_mm integer,
  production_days integer NOT NULL DEFAULT 3 CHECK (production_days >= 0),
  is_customizable boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  is_new boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  seo_title_fr text,
  seo_title_en text,
  seo_description_fr text,
  seo_description_en text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT products_promo_lte_price CHECK (
    promo_price_millimes IS NULL OR promo_price_millimes <= price_millimes
  )
);

CREATE TABLE public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  alt_fr text,
  alt_en text,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX product_images_one_primary
  ON public.product_images (product_id)
  WHERE is_primary;

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku text NOT NULL UNIQUE,
  color_id uuid REFERENCES public.colors(id) ON DELETE RESTRICT,
  material_id uuid REFERENCES public.materials(id) ON DELETE RESTRICT,
  price_millimes integer CHECK (price_millimes IS NULL OR price_millimes >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.customization_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  field_key text NOT NULL,
  field_type text NOT NULL CHECK (
    field_type IN ('text', 'textarea', 'number', 'color', 'select', 'multiselect', 'url', 'phone', 'email', 'file')
  ),
  label_fr text NOT NULL,
  label_en text NOT NULL,
  default_value text,
  is_required boolean NOT NULL DEFAULT false,
  max_length integer CHECK (max_length IS NULL OR max_length > 0),
  price_delta_millimes integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  accepted_file_types text[],
  max_file_size_bytes integer,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (product_id, field_key)
);

CREATE TABLE public.customization_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id uuid NOT NULL REFERENCES public.customization_fields(id) ON DELETE CASCADE,
  value text NOT NULL,
  label_fr text NOT NULL,
  label_en text NOT NULL,
  price_delta_millimes integer NOT NULL DEFAULT 0,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (field_id, value)
);

CREATE INDEX products_category_id_idx ON public.products (category_id);
CREATE INDEX products_published_idx ON public.products (is_published, is_archived);
CREATE INDEX products_featured_idx ON public.products (is_featured) WHERE is_published;
CREATE INDEX products_price_idx ON public.products (price_millimes);
CREATE INDEX product_variants_product_id_idx ON public.product_variants (product_id);
CREATE INDEX customization_fields_product_id_idx ON public.customization_fields (product_id);

CREATE TRIGGER categories_set_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER colors_set_updated_at BEFORE UPDATE ON public.colors
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER materials_set_updated_at BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER product_images_set_updated_at BEFORE UPDATE ON public.product_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER product_variants_set_updated_at BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER customization_fields_set_updated_at BEFORE UPDATE ON public.customization_fields
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER customization_options_set_updated_at BEFORE UPDATE ON public.customization_options
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
