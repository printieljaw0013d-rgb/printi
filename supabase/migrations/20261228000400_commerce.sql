-- Carts, orders, payments, stock, shipping and promotions.

CREATE SEQUENCE public.order_reference_seq START 1;

CREATE TABLE public.shipping_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  governorate_code text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  fee_millimes integer NOT NULL CHECK (fee_millimes >= 0),
  free_shipping_threshold_millimes integer CHECK (
    free_shipping_threshold_millimes IS NULL OR free_shipping_threshold_millimes >= 0
  ),
  estimated_days integer NOT NULL DEFAULT 3 CHECK (estimated_days >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.shipping_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_fr text NOT NULL,
  name_en text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  guest_token text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT carts_owner_required CHECK (user_id IS NOT NULL OR guest_token IS NOT NULL)
);

CREATE UNIQUE INDEX carts_one_per_user ON public.carts (user_id) WHERE user_id IS NOT NULL;

ALTER TABLE public.addresses
  ADD CONSTRAINT addresses_governorate_fk
  FOREIGN KEY (governorate_code) REFERENCES public.shipping_zones(governorate_code);

CREATE TABLE public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES public.carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  customization_hash text NOT NULL DEFAULT 'default',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX cart_items_unique_line
  ON public.cart_items (
    cart_id,
    product_id,
    (COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    customization_hash
  );

CREATE TABLE public.cart_item_customizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_item_id uuid NOT NULL REFERENCES public.cart_items(id) ON DELETE CASCADE,
  field_id uuid REFERENCES public.customization_fields(id) ON DELETE SET NULL,
  field_key text NOT NULL,
  value_text text,
  file_path text,
  price_delta_millimes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.favorites (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL CHECK (discount_type IN ('fixed', 'percent')),
  discount_value integer NOT NULL CHECK (discount_value > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  min_amount_millimes integer NOT NULL DEFAULT 0 CHECK (min_amount_millimes >= 0),
  usage_limit integer CHECK (usage_limit IS NULL OR usage_limit > 0),
  per_customer_limit integer CHECK (per_customer_limit IS NULL OR per_customer_limit > 0),
  is_active boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT coupons_percent_range CHECK (
    discount_type <> 'percent' OR discount_value BETWEEN 1 AND 100
  )
);

CREATE TABLE public.coupon_products (
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  PRIMARY KEY (coupon_id, product_id)
);

CREATE TABLE public.coupon_categories (
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (coupon_id, category_id)
);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  idempotency_key text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN (
      'pending', 'confirmed', 'in_production', 'ready_to_ship',
      'shipped', 'delivered', 'cancelled', 'returned'
    )
  ),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (
    payment_status IN ('unpaid', 'paid', 'refunded')
  ),
  customer_first_name text NOT NULL,
  customer_last_name text NOT NULL,
  customer_phone text NOT NULL CHECK (customer_phone ~ '^\+216[2-9][0-9]{7}$'),
  customer_email text,
  shipping_governorate_code text NOT NULL REFERENCES public.shipping_zones(governorate_code),
  shipping_city text NOT NULL,
  shipping_address text NOT NULL,
  shipping_postal_code text,
  delivery_instructions text,
  shipping_method_id uuid REFERENCES public.shipping_methods(id) ON DELETE RESTRICT,
  tracking_number text,
  coupon_id uuid REFERENCES public.coupons(id) ON DELETE SET NULL,
  coupon_code text,
  subtotal_millimes integer NOT NULL CHECK (subtotal_millimes >= 0),
  discount_millimes integer NOT NULL DEFAULT 0 CHECK (discount_millimes >= 0),
  shipping_millimes integer NOT NULL DEFAULT 0 CHECK (shipping_millimes >= 0),
  total_millimes integer NOT NULL CHECK (total_millimes >= 0),
  stock_restored boolean NOT NULL DEFAULT false,
  internal_notes text,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_fr text NOT NULL,
  product_name_en text NOT NULL,
  sku text NOT NULL,
  image_path text,
  color_name text,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_millimes integer NOT NULL CHECK (unit_price_millimes >= 0),
  line_total_millimes integer NOT NULL CHECK (line_total_millimes >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.order_item_customizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id uuid NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  field_key text NOT NULL,
  field_label_fr text NOT NULL,
  field_label_en text NOT NULL,
  value_text text,
  file_path text,
  price_delta_millimes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status text,
  to_status text NOT NULL,
  changed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  method text NOT NULL DEFAULT 'cash_on_delivery' CHECK (method IN ('cash_on_delivery', 'online')),
  status text NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'refunded')),
  amount_millimes integer NOT NULL CHECK (amount_millimes >= 0),
  refunded_millimes integer NOT NULL DEFAULT 0 CHECK (refunded_millimes >= 0),
  collected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT payments_refund_lte_amount CHECK (refunded_millimes <= amount_millimes)
);

CREATE TABLE public.coupon_usages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (coupon_id, order_id)
);

CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  movement_type text NOT NULL CHECK (
    movement_type IN ('in', 'out', 'adjustment', 'reservation', 'release', 'return')
  ),
  quantity integer NOT NULL CHECK (quantity <> 0),
  reason text,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX stock_movements_one_release_per_order
  ON public.stock_movements (
    order_id,
    product_id,
    (COALESCE(variant_id, '00000000-0000-0000-0000-000000000000'::uuid)),
    movement_type
  )
  WHERE movement_type IN ('release', 'return') AND order_id IS NOT NULL;

CREATE INDEX orders_status_idx ON public.orders (status, created_at DESC);
CREATE INDEX orders_user_id_idx ON public.orders (user_id);
CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX payments_order_id_idx ON public.payments (order_id);
CREATE INDEX stock_movements_product_id_idx ON public.stock_movements (product_id, created_at DESC);
CREATE INDEX cart_items_cart_id_idx ON public.cart_items (cart_id);

CREATE TRIGGER shipping_zones_set_updated_at BEFORE UPDATE ON public.shipping_zones
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER shipping_methods_set_updated_at BEFORE UPDATE ON public.shipping_methods
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER carts_set_updated_at BEFORE UPDATE ON public.carts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER cart_items_set_updated_at BEFORE UPDATE ON public.cart_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER cart_item_customizations_set_updated_at BEFORE UPDATE ON public.cart_item_customizations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER coupons_set_updated_at BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER orders_set_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER order_items_set_updated_at BEFORE UPDATE ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER order_item_customizations_set_updated_at BEFORE UPDATE ON public.order_item_customizations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER payments_set_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
