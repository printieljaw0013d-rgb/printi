import type {
  AdminCoupon,
  AdminCouponInput,
  AdminCustomerDetail,
  AdminCustomerListItem,
  AdminOrderDetail,
  AdminOrderList,
  AdminOrderListItem,
  OrderStatus,
  PaymentStatus,
  ShippingZone,
} from '@printi/shared';
import { formatPriceFromMillimes } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import {
  deleteDemoOrder,
  getDemoOrder,
  listAllDemoOrders,
  restoreDemoOrderStock,
  type DemoOrderRecord,
} from '../commerce/commerce.service.js';
import {
  createDemoCoupon,
  deleteDemoCoupon,
  demoShippingZones,
  listDemoCoupons,
  updateDemoCoupon,
  updateDemoShippingZone,
} from '../commerce/demo-shipping.js';
import { buildSimplePdf } from './admin-pdf.js';

function toListItem(order: DemoOrderRecord): AdminOrderListItem {
  return {
    reference: order.reference,
    customerName: `${order.customer.firstName} ${order.customer.lastName}`,
    email: order.customer.email ?? '',
    phone: order.customer.phone,
    governorateCode: order.customer.governorateCode,
    totalMillimes: order.totalMillimes,
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
  };
}

function toDetail(order: DemoOrderRecord): AdminOrderDetail {
  return {
    reference: order.reference,
    status: order.status,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: order.paymentStatus,
    refundedMillimes: order.refundedMillimes,
    customer: order.customer,
    items: order.items,
    files: order.files,
    history: order.history,
    internalNotes: order.internalNotes,
    subtotalMillimes: order.subtotalMillimes,
    discountMillimes: order.discountMillimes,
    shippingMillimes: order.shippingMillimes,
    totalMillimes: order.totalMillimes,
    couponCode: order.couponCode,
    createdAt: order.createdAt,
    stockRestored: order.stockRestored,
  };
}

function paginate<T>(items: T[], page = 1, limit = 12) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return { items: items.slice(start, start + limit), page, limit, total, totalPages };
}

function requireDemoOrder(reference: string) {
  const order = getDemoOrder(reference);
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }
  return order;
}

async function loadSupabaseOrders() {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }

  const { data, error } = await client
    .from('orders')
    .select(
      'id, reference, status, payment_status, customer_first_name, customer_last_name, customer_phone, customer_email, shipping_governorate_code, shipping_city, shipping_address, shipping_postal_code, delivery_instructions, coupon_code, subtotal_millimes, discount_millimes, shipping_millimes, total_millimes, internal_notes, stock_restored, created_at, order_items(product_name_fr, product_name_en, image_path, quantity, unit_price_millimes, line_total_millimes, sku, color_name, product_id, order_item_customizations(field_key, value_text, file_path)), order_status_history(to_status, note, created_at), payments(refunded_millimes)',
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(500, 'ORDER_FAILED', 'Impossible de charger les commandes.');
  }

  return data ?? [];
}

function supabaseToDetail(row: Awaited<ReturnType<typeof loadSupabaseOrders>>[number]): AdminOrderDetail {
  const items = Array.isArray(row.order_items) ? row.order_items : [];
  const history = Array.isArray(row.order_status_history) ? row.order_status_history : [];
  const payments = Array.isArray(row.payments) ? row.payments : [];
  const files = items.flatMap((item) => {
    const customizations = Array.isArray(item.order_item_customizations) ? item.order_item_customizations : [];
    return customizations.flatMap((field) => {
      const url = field.file_path || field.value_text || '';
      if (!url.startsWith('/uploads/') && !/^https?:\/\//.test(url)) {
        return [];
      }
      return [{ name: field.field_key, url }];
    });
  });

  return {
    reference: row.reference,
    status: row.status,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: row.payment_status as PaymentStatus,
    refundedMillimes: payments.reduce((sum, payment) => sum + (payment.refunded_millimes ?? 0), 0),
    customer: {
      firstName: row.customer_first_name,
      lastName: row.customer_last_name,
      phone: row.customer_phone,
      email: row.customer_email ?? undefined,
      governorateCode: row.shipping_governorate_code,
      city: row.shipping_city ?? undefined,
      address: row.shipping_address,
      postalCode: row.shipping_postal_code ?? undefined,
      note: row.delivery_instructions ?? undefined,
    },
    items: items.map((item) => ({
      slug: item.sku,
      nameFr: item.product_name_fr,
      nameEn: item.product_name_en,
      imageSrc: item.image_path ?? '',
      quantity: item.quantity,
      unitPriceMillimes: item.unit_price_millimes,
      lineTotalMillimes: item.line_total_millimes,
      colorSlug: item.color_name ?? undefined,
      customizations: Object.fromEntries(
        (Array.isArray(item.order_item_customizations) ? item.order_item_customizations : []).map((field) => [
          field.field_key,
          field.value_text ?? field.file_path ?? '',
        ]),
      ),
    })),
    files,
    history: history
      .map((entry) => ({ status: entry.to_status, createdAt: entry.created_at, note: entry.note }))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    internalNotes: row.internal_notes,
    subtotalMillimes: row.subtotal_millimes,
    discountMillimes: row.discount_millimes,
    shippingMillimes: row.shipping_millimes,
    totalMillimes: row.total_millimes,
    couponCode: row.coupon_code,
    createdAt: row.created_at,
    stockRestored: row.stock_restored,
  };
}

export async function listAdminOrders(query: {
  q?: string | undefined;
  status?: string | undefined;
  paymentStatus?: string | undefined;
  page?: number | undefined;
  limit?: number | undefined;
}): Promise<AdminOrderList> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;
  const needle = query.q?.toLowerCase() ?? '';

  const source = !isSupabaseConfigured()
    ? listAllDemoOrders().map(toListItem)
    : (await loadSupabaseOrders()).map((row) => ({
        reference: row.reference,
        customerName: `${row.customer_first_name} ${row.customer_last_name}`,
        email: row.customer_email ?? '',
        phone: row.customer_phone,
        governorateCode: row.shipping_governorate_code,
        totalMillimes: row.total_millimes,
        status: row.status,
        paymentStatus: row.payment_status as PaymentStatus,
        createdAt: row.created_at,
      }));

  const searched = source.filter((order) => {
    if (query.paymentStatus && order.paymentStatus !== query.paymentStatus) return false;
    if (!needle) return true;
    return `${order.reference} ${order.customerName} ${order.email} ${order.phone}`.toLowerCase().includes(needle);
  });
  const statusCounts = searched.reduce<Record<string, number>>((counts, order) => {
    counts[order.status] = (counts[order.status] ?? 0) + 1;
    return counts;
  }, {});
  const filtered = query.status ? searched.filter((order) => order.status === query.status) : searched;

  return { ...paginate(filtered, page, limit), statusCounts };
}

export async function getAdminOrder(reference: string): Promise<AdminOrderDetail> {
  if (!isSupabaseConfigured()) {
    return toDetail(requireDemoOrder(reference));
  }
  const rows = await loadSupabaseOrders();
  const row = rows.find((item) => item.reference === reference);
  if (!row) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }
  return supabaseToDetail(row);
}

async function restoreSupabaseStock(reference: string) {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }
  const { data: order } = await client.from('orders').select('id, stock_restored').eq('reference', reference).maybeSingle();
  if (!order || order.stock_restored) {
    return;
  }
  const { data: items } = await client.from('order_items').select('product_id, quantity').eq('order_id', order.id);
  for (const item of items ?? []) {
    if (!item.product_id) continue;
    const { data: product } = await client.from('products').select('stock_quantity').eq('id', item.product_id).maybeSingle();
    if (!product) continue;
    await client
      .from('products')
      .update({ stock_quantity: product.stock_quantity + item.quantity })
      .eq('id', item.product_id);
    await client.from('stock_movements').insert({
      product_id: item.product_id,
      order_id: order.id,
      movement_type: 'release',
      quantity: item.quantity,
      reason: 'Annulation ou retour',
    });
  }
  await client.from('orders').update({ stock_restored: true }).eq('id', order.id);
}

export async function updateAdminOrderStatus(reference: string, status: OrderStatus, note?: string, actorId?: string) {
  if (!isSupabaseConfigured()) {
    const order = requireDemoOrder(reference);
    if (order.status === status) {
      return toDetail(order);
    }
    order.status = status;
    order.history.push({ status, createdAt: new Date().toISOString(), note: note ?? null });
    if ((status === 'cancelled' || status === 'returned') && !order.stockRestored) {
      restoreDemoOrderStock(order);
    }
    return toDetail(order);
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }
  const current = await getAdminOrder(reference);
  const { data: order } = await client.from('orders').select('id, status').eq('reference', reference).maybeSingle();
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }
  await client.from('orders').update({ status }).eq('id', order.id);
  await client.from('order_status_history').insert({
    order_id: order.id,
    from_status: current.status,
    to_status: status,
    changed_by: actorId ?? null,
    note: note ?? null,
  });
  if (status === 'cancelled' || status === 'returned') {
    await restoreSupabaseStock(reference);
  }
  return getAdminOrder(reference);
}

export async function deleteAdminOrder(reference: string) {
  if (!isSupabaseConfigured()) {
    if (!deleteDemoOrder(reference)) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
    }
    return;
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }
  const current = await getAdminOrder(reference);
  if (!current.stockRestored) {
    await restoreSupabaseStock(reference);
  }
  const { error } = await client.from('orders').delete().eq('reference', reference);
  if (error) {
    throw new AppError(500, 'ORDER_DELETE_FAILED', 'Impossible de supprimer la commande.');
  }
}

export async function updateAdminOrderPayment(reference: string, paymentStatus: PaymentStatus) {
  if (!isSupabaseConfigured()) {
    const order = requireDemoOrder(reference);
    order.paymentStatus = paymentStatus;
    order.refundedMillimes = paymentStatus === 'refunded' ? order.totalMillimes : 0;
    return toDetail(order);
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }
  const { data: order } = await client.from('orders').select('id, total_millimes').eq('reference', reference).maybeSingle();
  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }
  await client.from('orders').update({ payment_status: paymentStatus }).eq('id', order.id);
  await client
    .from('payments')
    .update({
      status: paymentStatus,
      refunded_millimes: paymentStatus === 'refunded' ? order.total_millimes : 0,
      collected_at: paymentStatus === 'paid' ? new Date().toISOString() : null,
    })
    .eq('order_id', order.id);
  return getAdminOrder(reference);
}

export async function updateAdminOrderNotes(reference: string, internalNotes: string) {
  if (!isSupabaseConfigured()) {
    const order = requireDemoOrder(reference);
    order.internalNotes = internalNotes;
    return toDetail(order);
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'Les commandes sont indisponibles.');
  }
  await client.from('orders').update({ internal_notes: internalNotes }).eq('reference', reference);
  return getAdminOrder(reference);
}

export async function buildAdminOrderPdf(reference: string, kind: 'order' | 'delivery') {
  const order = await getAdminOrder(reference);
  const title = kind === 'delivery' ? `Bon de livraison ${order.reference}` : `Bon de commande ${order.reference}`;
  const lines = [
    `Client : ${order.customer.firstName} ${order.customer.lastName}`,
    `Telephone : ${order.customer.phone}`,
    `Adresse : ${order.customer.address}${order.customer.city ? `, ${order.customer.city}` : ''}`,
    `Gouvernorat : ${order.customer.governorateCode}`,
    `Statut : ${order.status} / ${order.paymentStatus}`,
    '',
    ...order.items.map(
      (item) => `${item.quantity} x ${item.nameFr} — ${formatPriceFromMillimes(item.lineTotalMillimes)}`,
    ),
    '',
    `Sous-total : ${formatPriceFromMillimes(order.subtotalMillimes)}`,
    `Remise : ${formatPriceFromMillimes(order.discountMillimes)}`,
    `Livraison : ${formatPriceFromMillimes(order.shippingMillimes)}`,
    `Total : ${formatPriceFromMillimes(order.totalMillimes)}`,
    'Paiement a la livraison',
  ];
  return buildSimplePdf(title, lines);
}

function collectCustomers(details: AdminOrderDetail[]): AdminCustomerListItem[] {
  const map = new Map<string, AdminCustomerListItem>();
  for (const order of details) {
    const id = order.customer.phone;
    const current = map.get(id);
    const spent = order.paymentStatus === 'paid' ? order.totalMillimes : 0;
    if (!current) {
      map.set(id, {
        id,
        name: `${order.customer.firstName} ${order.customer.lastName}`,
        phone: order.customer.phone,
        email: order.customer.email ?? '',
        orderCount: 1,
        spentMillimes: spent,
        lastOrderAt: order.createdAt,
      });
    } else {
      current.orderCount += 1;
      current.spentMillimes += spent;
      if (!current.lastOrderAt || order.createdAt > current.lastOrderAt) {
        current.lastOrderAt = order.createdAt;
      }
    }
  }
  return [...map.values()].sort((a, b) => (b.lastOrderAt ?? '').localeCompare(a.lastOrderAt ?? ''));
}

async function allOrderDetails() {
  if (!isSupabaseConfigured()) {
    return listAllDemoOrders().map(toDetail);
  }
  return (await loadSupabaseOrders()).map(supabaseToDetail);
}

export async function listAdminCustomers(q?: string): Promise<AdminCustomerListItem[]> {
  const details = await allOrderDetails();
  const customers = collectCustomers(details);
  const needle = q?.toLowerCase() ?? '';
  if (!needle) return customers;
  return customers.filter((customer) => `${customer.name} ${customer.phone} ${customer.email}`.toLowerCase().includes(needle));
}

export async function getAdminCustomer(id: string): Promise<AdminCustomerDetail> {
  const details = (await allOrderDetails()).filter((order) => order.customer.phone === id);
  if (!details.length) {
    throw new AppError(404, 'CUSTOMER_NOT_FOUND', 'Client introuvable.');
  }
  const summary = collectCustomers(details)[0]!;
  const addresses = [
    ...new Map(
      details.map((order) => [
        `${order.customer.governorateCode}-${order.customer.city ?? ''}-${order.customer.address}`,
        {
          governorateCode: order.customer.governorateCode,
          city: order.customer.city,
          address: order.customer.address,
        },
      ]),
    ).values(),
  ];
  return { ...summary, addresses, orders: details.map((order) => toListItemFromDetail(order)) };
}

function toListItemFromDetail(order: AdminOrderDetail): AdminOrderListItem {
  return {
    reference: order.reference,
    customerName: `${order.customer.firstName} ${order.customer.lastName}`,
    email: order.customer.email ?? '',
    phone: order.customer.phone,
    governorateCode: order.customer.governorateCode,
    totalMillimes: order.totalMillimes,
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
  };
}

export async function exportAdminCustomersCsv() {
  const customers = await listAdminCustomers();
  const header = 'nom,telephone,email,commandes,total_depense_millimes,derniere_commande';
  const rows = customers.map((customer) =>
    [customer.name, customer.phone, customer.email, customer.orderCount, customer.spentMillimes, customer.lastOrderAt ?? ''].join(
      ',',
    ),
  );
  return [header, ...rows].join('\n');
}

export async function listAdminCoupons(): Promise<AdminCoupon[]> {
  if (!isSupabaseConfigured()) {
    return listDemoCoupons();
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'COUPON_UNAVAILABLE', 'Les promotions sont indisponibles.');
  }
  const { data, error } = await client
    .from('coupons')
    .select('id, code, discount_type, discount_value, min_amount_millimes, is_active')
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'COUPON_FAILED', 'Impossible de charger les promotions.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    discountType: row.discount_type,
    discountValue: row.discount_value,
    minAmountMillimes: row.min_amount_millimes,
    isActive: row.is_active,
  }));
}

export async function createAdminCoupon(input: AdminCouponInput): Promise<AdminCoupon> {
  if (input.discountType === 'percent' && (input.discountValue < 1 || input.discountValue > 100)) {
    throw new AppError(400, 'COUPON_INVALID', 'Le pourcentage doit être compris entre 1 et 100.');
  }
  if (!isSupabaseConfigured()) {
    return createDemoCoupon({
      code: input.code,
      discountType: input.discountType,
      discountValue: input.discountValue,
      minAmountMillimes: input.minAmountMillimes,
      isActive: input.isActive ?? true,
    });
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'COUPON_UNAVAILABLE', 'Les promotions sont indisponibles.');
  }
  const { data, error } = await client
    .from('coupons')
    .insert({
      code: input.code.trim().toUpperCase(),
      discount_type: input.discountType,
      discount_value: input.discountValue,
      min_amount_millimes: input.minAmountMillimes,
      is_active: input.isActive ?? true,
    })
    .select('id, code, discount_type, discount_value, min_amount_millimes, is_active')
    .single();
  if (error || !data) {
    throw new AppError(400, 'COUPON_INVALID', 'Impossible de créer le code.');
  }
  return {
    id: data.id,
    code: data.code,
    discountType: data.discount_type,
    discountValue: data.discount_value,
    minAmountMillimes: data.min_amount_millimes,
    isActive: data.is_active,
  };
}

export async function updateAdminCoupon(id: string, input: AdminCouponInput): Promise<AdminCoupon> {
  if (!isSupabaseConfigured()) {
    const coupon = updateDemoCoupon(id, {
      code: input.code,
      discountType: input.discountType,
      discountValue: input.discountValue,
      minAmountMillimes: input.minAmountMillimes,
      isActive: input.isActive ?? true,
    });
    if (!coupon) {
      throw new AppError(404, 'COUPON_NOT_FOUND', 'Code introuvable.');
    }
    return coupon;
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'COUPON_UNAVAILABLE', 'Les promotions sont indisponibles.');
  }
  const { data, error } = await client
    .from('coupons')
    .update({
      code: input.code.trim().toUpperCase(),
      discount_type: input.discountType,
      discount_value: input.discountValue,
      min_amount_millimes: input.minAmountMillimes,
      is_active: input.isActive ?? true,
    })
    .eq('id', id)
    .select('id, code, discount_type, discount_value, min_amount_millimes, is_active')
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'COUPON_NOT_FOUND', 'Code introuvable.');
  }
  return {
    id: data.id,
    code: data.code,
    discountType: data.discount_type,
    discountValue: data.discount_value,
    minAmountMillimes: data.min_amount_millimes,
    isActive: data.is_active,
  };
}

export async function deleteAdminCoupon(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    if (!deleteDemoCoupon(id)) {
      throw new AppError(404, 'COUPON_NOT_FOUND', 'Code introuvable.');
    }
    return;
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'COUPON_UNAVAILABLE', 'Les promotions sont indisponibles.');
  }
  const { data, error } = await client.from('coupons').delete().eq('id', id).select('id').maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'COUPON_NOT_FOUND', 'Code introuvable.');
  }
}

export async function listAdminShippingZones(): Promise<ShippingZone[]> {
  if (!isSupabaseConfigured()) {
    return demoShippingZones;
  }
  const client = createServiceClient();
  if (!client) {
    return demoShippingZones;
  }
  const { data, error } = await client
    .from('shipping_zones')
    .select('governorate_code, name_fr, name_en, fee_millimes, free_shipping_threshold_millimes, estimated_days')
    .order('name_fr');
  if (error) {
    throw new AppError(503, 'SHIPPING_UNAVAILABLE', 'Les frais de livraison sont indisponibles.');
  }
  return (data ?? []).map((row) => ({
    code: row.governorate_code,
    nameFr: row.name_fr,
    nameEn: row.name_en,
    feeMillimes: row.fee_millimes,
    freeShippingThresholdMillimes: row.free_shipping_threshold_millimes,
    estimatedDays: row.estimated_days,
  }));
}

export async function updateAdminShippingZone(
  code: string,
  input: { feeMillimes: number; freeShippingThresholdMillimes: number | null; estimatedDays: number },
) {
  if (!isSupabaseConfigured()) {
    const zone = updateDemoShippingZone(code, input);
    if (!zone) {
      throw new AppError(404, 'ZONE_NOT_FOUND', 'Gouvernorat introuvable.');
    }
    return zone;
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'SHIPPING_UNAVAILABLE', 'Les frais de livraison sont indisponibles.');
  }
  const { data, error } = await client
    .from('shipping_zones')
    .update({
      fee_millimes: input.feeMillimes,
      free_shipping_threshold_millimes: input.freeShippingThresholdMillimes,
      estimated_days: input.estimatedDays,
    })
    .eq('governorate_code', code)
    .select('governorate_code, name_fr, name_en, fee_millimes, free_shipping_threshold_millimes, estimated_days')
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'ZONE_NOT_FOUND', 'Gouvernorat introuvable.');
  }
  return {
    code: data.governorate_code,
    nameFr: data.name_fr,
    nameEn: data.name_en,
    feeMillimes: data.fee_millimes,
    freeShippingThresholdMillimes: data.free_shipping_threshold_millimes,
    estimatedDays: data.estimated_days,
  };
}
