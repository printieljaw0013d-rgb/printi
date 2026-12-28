-- Row Level Security. The backend service role bypasses these policies.

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_item_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_item_customizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_scan_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public catalog and content
CREATE POLICY categories_public_read ON public.categories
  FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_archived = false);

CREATE POLICY colors_public_read ON public.colors
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY materials_public_read ON public.materials
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY products_public_read ON public.products
  FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_archived = false);

CREATE POLICY product_images_public_read ON public.product_images
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_published = true AND p.is_archived = false
    )
  );

CREATE POLICY product_variants_public_read ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_published = true AND p.is_archived = false
    )
  );

CREATE POLICY customization_fields_public_read ON public.customization_fields
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.is_published = true AND p.is_archived = false
    )
  );

CREATE POLICY customization_options_public_read ON public.customization_options
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.customization_fields f
      JOIN public.products p ON p.id = f.product_id
      WHERE f.id = field_id AND p.is_published = true AND p.is_archived = false
    )
  );

CREATE POLICY shipping_zones_public_read ON public.shipping_zones
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY shipping_methods_public_read ON public.shipping_methods
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY banners_public_read ON public.banners
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY faqs_public_read ON public.faqs
  FOR SELECT TO anon, authenticated USING (is_published = true);

CREATE POLICY content_blocks_public_read ON public.content_blocks
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY site_settings_public_read ON public.site_settings
  FOR SELECT TO anon, authenticated USING (is_public = true);

CREATE POLICY reviews_public_read ON public.reviews
  FOR SELECT TO anon, authenticated USING (status = 'published');

-- Profiles and addresses
CREATE POLICY profiles_self_read ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff());

CREATE POLICY profiles_self_update ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY addresses_owner_all ON public.addresses
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('customers.read'))
  WITH CHECK (user_id = auth.uid() OR public.has_permission('customers.write'));

CREATE POLICY user_roles_self_read ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('users.read'));

CREATE POLICY roles_staff_read ON public.roles
  FOR SELECT TO authenticated
  USING (public.has_permission('users.read') OR public.is_staff());

-- Carts: authenticated owner. Guest carts are handled by the backend.
CREATE POLICY carts_owner_all ON public.carts
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY cart_items_owner_all ON public.cart_items
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.user_id = auth.uid())
  );

CREATE POLICY cart_item_customizations_owner_all ON public.cart_item_customizations
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.cart_items i
      JOIN public.carts c ON c.id = i.cart_id
      WHERE i.id = cart_item_id AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.cart_items i
      JOIN public.carts c ON c.id = i.cart_id
      WHERE i.id = cart_item_id AND c.user_id = auth.uid()
    )
  );

CREATE POLICY favorites_owner_all ON public.favorites
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Orders: customers see their own. Writes go through the backend.
CREATE POLICY orders_owner_read ON public.orders
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('orders.read'));

CREATE POLICY order_items_owner_read ON public.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.has_permission('orders.read'))
    )
  );

CREATE POLICY order_item_customizations_owner_read ON public.order_item_customizations
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.order_items i
      JOIN public.orders o ON o.id = i.order_id
      WHERE i.id = order_item_id
        AND (o.user_id = auth.uid() OR public.has_permission('orders.read'))
    )
  );

CREATE POLICY order_status_history_owner_read ON public.order_status_history
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.has_permission('orders.read'))
    )
  );

CREATE POLICY payments_staff_read ON public.payments
  FOR SELECT TO authenticated
  USING (public.has_permission('payments.read'));

CREATE POLICY quotes_owner_read ON public.quote_requests
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_permission('quotes.read'));

CREATE POLICY quotes_owner_insert ON public.quote_requests
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY quote_files_owner_read ON public.quote_files
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quote_requests q
      WHERE q.id = quote_request_id
        AND (q.user_id = auth.uid() OR public.has_permission('quotes.read'))
    )
  );

CREATE POLICY quotes_admin_read ON public.quotes
  FOR SELECT TO authenticated
  USING (
    public.has_permission('quotes.read')
    OR EXISTS (
      SELECT 1 FROM public.quote_requests q
      WHERE q.id = quote_request_id AND q.user_id = auth.uid()
    )
  );

CREATE POLICY reviews_owner_insert ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY notifications_owner_read ON public.notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR (audience = 'staff' AND public.is_staff()));

CREATE POLICY notifications_owner_update ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR (audience = 'staff' AND public.is_staff()))
  WITH CHECK (user_id = auth.uid() OR (audience = 'staff' AND public.is_staff()));

-- Staff write policies
CREATE POLICY products_staff_write ON public.products
  FOR ALL TO authenticated
  USING (public.has_permission('products.write'))
  WITH CHECK (public.has_permission('products.write'));

CREATE POLICY categories_staff_write ON public.categories
  FOR ALL TO authenticated
  USING (public.has_permission('categories.write'))
  WITH CHECK (public.has_permission('categories.write'));

CREATE POLICY orders_staff_write ON public.orders
  FOR UPDATE TO authenticated
  USING (public.has_permission('orders.write'))
  WITH CHECK (public.has_permission('orders.write'));

CREATE POLICY stock_staff_all ON public.stock_movements
  FOR ALL TO authenticated
  USING (public.has_permission('stocks.write'))
  WITH CHECK (public.has_permission('stocks.write'));

CREATE POLICY coupons_staff_all ON public.coupons
  FOR ALL TO authenticated
  USING (public.has_permission('promotions.write'))
  WITH CHECK (public.has_permission('promotions.write'));

CREATE POLICY nfc_staff_all ON public.nfc_links
  FOR ALL TO authenticated
  USING (public.has_permission('nfc.write'))
  WITH CHECK (public.has_permission('nfc.write'));

CREATE POLICY nfc_jobs_staff_all ON public.nfc_jobs
  FOR ALL TO authenticated
  USING (public.has_permission('nfc.write'))
  WITH CHECK (public.has_permission('nfc.write'));

CREATE POLICY audit_staff_read ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_permission('audit.read'));

CREATE POLICY settings_staff_write ON public.site_settings
  FOR ALL TO authenticated
  USING (public.has_permission('settings.write'))
  WITH CHECK (public.has_permission('settings.write'));
