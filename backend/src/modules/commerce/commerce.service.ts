import type {
  CartLineInput,
  CartQuote,
  CartQuoteRequest,
  CheckoutCustomer,
  OrderConfirmation,
  PlaceOrderRequest,
  QuotedCartLine,
  ShippingZone,
} from '@printi/shared';
import { normalizeTunisianPhone } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { decrementDemoStock, incrementDemoStock } from '../catalog/demo-inventory.js';
import { getProductBySlug, quoteProductBySlug } from '../catalog/catalog.service.js';
import { demoShippingZones, findDemoCoupon } from './demo-shipping.js';

export interface DemoOrderFile {
  name: string;
  url: string;
}

export interface DemoOrderRecord extends OrderConfirmation {
  userId: string | null;
  createdAt: string;
  history: Array<{ status: string; createdAt: string; note: string | null }>;
  internalNotes: string | null;
  stockRestored: boolean;
  refundedMillimes: number;
  files: DemoOrderFile[];
}

const demoOrders = new Map<string, DemoOrderRecord>();
const demoOrdersByKey = new Map<string, string>();
const demoUserCarts = new Map<string, CartLineInput[]>();
const demoAdminNotes: string[] = [];
let demoOrderSeq = 1;

function seedDemoCustomerOrder() {
  if (demoOrders.has('PJ-2026-DEMO')) {
    return;
  }

  const createdAt = '2026-12-20T10:00:00.000Z';
  demoOrders.set('PJ-2026-DEMO', {
    reference: 'PJ-2026-DEMO',
    status: 'delivered',
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'paid',
    userId: 'demo-customer',
    createdAt,
    customer: {
      firstName: 'Amira',
      lastName: 'Ben Salah',
      phone: '+21620123456',
      email: 'client@printi.tn',
      governorateCode: 'tunis',
      city: 'Tunis',
      address: '10 rue de Marseille',
      note: 'Commande de démonstration livrée',
    },
    items: [
      {
        slug: 'lampe-lune-3d',
        productId: 'demo-lampe-lune-3d',
        nameFr: 'Lampe Lune 3D',
        nameEn: '3D Moon Lamp',
        imageSrc: '/images/lampe-lune-3d.jpg',
        quantity: 1,
        unitPriceMillimes: 25000,
        lineTotalMillimes: 25000,
        colorSlug: 'blanc',
        customizations: { color: 'blanc' },
      },
    ],
    subtotalMillimes: 25000,
    discountMillimes: 0,
    shippingMillimes: 7000,
    totalMillimes: 32000,
    couponCode: null,
    history: [
      { status: 'pending', createdAt, note: null },
      { status: 'confirmed', createdAt: '2026-12-20T11:00:00.000Z', note: null },
      { status: 'shipped', createdAt: '2026-12-21T09:00:00.000Z', note: null },
      { status: 'delivered', createdAt: '2026-12-22T16:00:00.000Z', note: null },
    ],
    internalNotes: null,
    stockRestored: false,
    refundedMillimes: 0,
    files: [],
  });
}

seedDemoCustomerOrder();

function seedDashboardOrders() {
  if (demoOrders.has('PJ-2026-A001')) {
    return;
  }

  const seeds: DemoOrderRecord[] = [
    {
      reference: 'PJ-2026-A001',
      status: 'pending',
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'unpaid',
      userId: null,
      createdAt: '2026-12-28T08:15:00.000Z',
      customer: {
        firstName: 'Sami',
        lastName: 'Trabelsi',
        phone: '+21622333444',
        email: 'sami@printi.tn',
        governorateCode: 'sfax',
        city: 'Sfax',
        address: '12 rue de la République',
      },
      items: [
        {
          slug: 'carte-nfc-personnalisee',
          productId: 'demo-carte-nfc-personnalisee',
          nameFr: 'Carte NFC personnalisée',
          nameEn: 'Custom NFC card',
          imageSrc: '/images/carte-nfc-personnalisee.jpg',
          quantity: 2,
          unitPriceMillimes: 35000,
          lineTotalMillimes: 70000,
        },
      ],
      subtotalMillimes: 70000,
      discountMillimes: 0,
      shippingMillimes: 8000,
      totalMillimes: 78000,
      couponCode: null,
      history: [{ status: 'pending', createdAt: '2026-12-28T08:15:00.000Z', note: null }],
      internalNotes: null,
      stockRestored: false,
      refundedMillimes: 0,
      files: [],
    },
    {
      reference: 'PJ-2026-A002',
      status: 'in_production',
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'unpaid',
      userId: null,
      createdAt: '2026-12-26T11:00:00.000Z',
      customer: {
        firstName: 'Nour',
        lastName: 'Gharbi',
        phone: '+21624555666',
        email: 'nour@printi.tn',
        governorateCode: 'sousse',
        city: 'Sousse',
        address: '5 avenue Habib Bourguiba',
      },
      items: [
        {
          slug: 'porte-cles-nfc',
          productId: 'demo-porte-cles-nfc',
          nameFr: 'Porte-clés NFC',
          nameEn: 'NFC keychain',
          imageSrc: '/images/porte-cles-nfc.jpg',
          quantity: 3,
          unitPriceMillimes: 18000,
          lineTotalMillimes: 54000,
        },
      ],
      subtotalMillimes: 54000,
      discountMillimes: 0,
      shippingMillimes: 8000,
      totalMillimes: 62000,
      couponCode: null,
      history: [{ status: 'in_production', createdAt: '2026-12-26T11:00:00.000Z', note: null }],
      internalNotes: null,
      stockRestored: false,
      refundedMillimes: 0,
      files: [],
    },
    {
      reference: 'PJ-2026-A003',
      status: 'delivered',
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'paid',
      userId: null,
      createdAt: '2026-12-18T14:20:00.000Z',
      customer: {
        firstName: 'Youssef',
        lastName: 'Mansouri',
        phone: '+21626777888',
        email: 'youssef@printi.tn',
        governorateCode: 'nabeul',
        city: 'Nabeul',
        address: '8 rue Ibn Khaldoun',
      },
      items: [
        {
          slug: 'vase-design-3d',
          productId: 'demo-vase-design-3d',
          nameFr: 'Vase design 3D',
          nameEn: '3D design vase',
          imageSrc: '/images/vase-design-3d.jpg',
          quantity: 1,
          unitPriceMillimes: 29000,
          lineTotalMillimes: 29000,
        },
      ],
      subtotalMillimes: 29000,
      discountMillimes: 0,
      shippingMillimes: 8000,
      totalMillimes: 37000,
      couponCode: null,
      history: [{ status: 'delivered', createdAt: '2026-12-20T16:00:00.000Z', note: null }],
      internalNotes: null,
      stockRestored: false,
      refundedMillimes: 0,
      files: [],
    },
  ];

  for (const order of seeds) {
    demoOrders.set(order.reference, order);
  }
}

seedDashboardOrders();

export function listAllDemoOrders() {
  return [...demoOrders.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listDemoOrdersForUser(userId: string) {
  return [...demoOrders.values()]
    .filter((order) => order.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getDemoOrderForUser(userId: string, reference: string) {
  const order = demoOrders.get(reference);
  if (!order || order.userId !== userId) {
    return null;
  }
  return order;
}

function lineKey(item: CartLineInput) {
  const custom = item.customizations ?? {};
  const serialized = Object.keys(custom)
    .sort()
    .map((key) => `${key}=${custom[key]}`)
    .join('&');
  return `${item.slug}::${item.colorSlug ?? custom.color ?? ''}::${serialized}`;
}

export function mergeCartItems(base: CartLineInput[], incoming: CartLineInput[]) {
  const merged = new Map<string, CartLineInput>();
  for (const item of [...base, ...incoming]) {
    const key = lineKey(item);
    const existing = merged.get(key);
    if (existing) {
      merged.set(key, { ...existing, quantity: Math.min(99, existing.quantity + item.quantity) });
    } else {
      merged.set(key, { ...item, quantity: item.quantity });
    }
  }
  return [...merged.values()];
}

async function listShippingZones(): Promise<ShippingZone[]> {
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
    .eq('is_active', true)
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

async function quoteLines(items: CartLineInput[]): Promise<QuotedCartLine[]> {
  const quoted: QuotedCartLine[] = [];

  for (const item of items) {
    const detail = await getProductBySlug(item.slug);
    const quote = await quoteProductBySlug(item.slug, {
      quantity: item.quantity,
      colorSlug: item.colorSlug,
      customizations: item.customizations,
    });

    quoted.push({
      slug: detail.slug,
      productId: detail.id,
      nameFr: detail.nameFr,
      nameEn: detail.nameEn,
      imageSrc: detail.imageSrc,
      quantity: item.quantity,
      unitPriceMillimes: quote.unitPriceMillimes,
      lineTotalMillimes: quote.totalMillimes,
      colorSlug: item.colorSlug,
      customizations: item.customizations,
    });
  }

  return quoted;
}

async function resolveCoupon(code: string | undefined, subtotal: number) {
  if (!code) {
    return { couponCode: null as string | null, discountMillimes: 0 };
  }

  const normalized = code.trim().toUpperCase();

  if (!isSupabaseConfigured()) {
    const coupon = findDemoCoupon(normalized);
    if (!coupon || !coupon.isActive) {
      throw new AppError(400, 'COUPON_INVALID', 'Code promotionnel invalide.');
    }
    if (subtotal < coupon.minAmountMillimes) {
      throw new AppError(400, 'COUPON_MIN_AMOUNT', 'Le montant minimum du code n’est pas atteint.');
    }
    const discountMillimes =
      coupon.discountType === 'percent'
        ? Math.floor((subtotal * coupon.discountValue) / 100)
        : Math.min(subtotal, coupon.discountValue);
    return {
      couponCode: coupon.code,
      discountMillimes,
    };
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'COUPON_UNAVAILABLE', 'Les codes promotionnels sont indisponibles.');
  }

  const { data, error } = await client
    .from('coupons')
    .select('code, discount_type, discount_value, min_amount_millimes, is_active, starts_at, ends_at')
    .eq('code', normalized)
    .maybeSingle();

  if (error || !data || !data.is_active) {
    throw new AppError(400, 'COUPON_INVALID', 'Code promotionnel invalide.');
  }

  if (subtotal < data.min_amount_millimes) {
    throw new AppError(400, 'COUPON_MIN_AMOUNT', 'Le montant minimum du code n’est pas atteint.');
  }

  const discount =
    data.discount_type === 'percent'
      ? Math.floor((subtotal * data.discount_value) / 100)
      : Math.min(subtotal, data.discount_value);

  return { couponCode: data.code as string, discountMillimes: discount };
}

async function resolveShipping(governorateCode: string | undefined, payable: number) {
  if (!governorateCode) {
    return 0;
  }

  const zones = await listShippingZones();
  const zone = zones.find((item) => item.code === governorateCode);
  if (!zone) {
    throw new AppError(400, 'GOVERNORATE_INVALID', 'Gouvernorat invalide.');
  }

  if (zone.freeShippingThresholdMillimes != null && payable >= zone.freeShippingThresholdMillimes) {
    return 0;
  }

  return zone.feeMillimes;
}

export async function getShippingZones() {
  return listShippingZones();
}

export async function quoteCart(input: CartQuoteRequest): Promise<CartQuote> {
  const items = await quoteLines(input.items);
  const subtotalMillimes = items.reduce((sum, item) => sum + item.lineTotalMillimes, 0);
  const coupon = await resolveCoupon(input.couponCode, subtotalMillimes);
  const shippingMillimes = await resolveShipping(
    input.governorateCode,
    subtotalMillimes - coupon.discountMillimes,
  );

  return {
    items,
    subtotalMillimes,
    discountMillimes: coupon.discountMillimes,
    shippingMillimes,
    totalMillimes: subtotalMillimes - coupon.discountMillimes + shippingMillimes,
    couponCode: coupon.couponCode,
  };
}

export async function getUserCart(userId: string) {
  if (!isSupabaseConfigured()) {
    return demoUserCarts.get(userId) ?? [];
  }
  return demoUserCarts.get(userId) ?? [];
}

export async function saveUserCart(userId: string, items: CartLineInput[]) {
  demoUserCarts.set(userId, items);
  return items;
}

export async function mergeUserCart(userId: string, guestItems: CartLineInput[]) {
  const current = await getUserCart(userId);
  const merged = mergeCartItems(current, guestItems);
  return saveUserCart(userId, merged);
}

async function reserveDemoStock(items: QuotedCartLine[]) {
  for (const item of items) {
    if (!decrementDemoStock(item.productId, item.quantity)) {
      throw new AppError(400, 'INSUFFICIENT_STOCK', 'Stock insuffisant pour finaliser la commande.');
    }
  }
}

async function persistSupabaseOrder(
  quote: CartQuote,
  customer: CheckoutCustomer,
  idempotencyKey: string,
  userId?: string,
) {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'La commande est temporairement indisponible.');
  }

  const existing = await client.from('orders').select('reference').eq('idempotency_key', idempotencyKey).maybeSingle();
  if (existing.data?.reference) {
    return getOrderByReference(existing.data.reference);
  }

  const phone = normalizeTunisianPhone(customer.phone);
  if (!phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  const reference = `PJ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const { data: order, error } = await client
    .from('orders')
    .insert({
      reference,
      user_id: userId ?? null,
      idempotency_key: idempotencyKey,
      status: 'pending',
      payment_status: 'unpaid',
      customer_first_name: customer.firstName,
      customer_last_name: customer.lastName,
      customer_phone: phone,
      customer_email: customer.email || null,
      shipping_governorate_code: customer.governorateCode,
      shipping_city: customer.city || null,
      shipping_address: customer.address,
      shipping_postal_code: customer.postalCode || null,
      delivery_instructions: customer.note || null,
      coupon_code: quote.couponCode,
      subtotal_millimes: quote.subtotalMillimes,
      discount_millimes: quote.discountMillimes,
      shipping_millimes: quote.shippingMillimes,
      total_millimes: quote.totalMillimes,
    })
    .select('id, reference')
    .single();

  if (error || !order) {
    throw new AppError(500, 'ORDER_FAILED', 'Impossible d’enregistrer la commande.');
  }

  for (const item of quote.items) {
    const detail = await getProductBySlug(item.slug);
    const { data: orderItem, error: itemError } = await client
      .from('order_items')
      .insert({
        order_id: order.id,
        product_id: detail.id,
        product_name_fr: detail.nameFr,
        product_name_en: detail.nameEn,
        sku: detail.sku,
        image_path: detail.imageSrc,
        quantity: item.quantity,
        unit_price_millimes: item.unitPriceMillimes,
        line_total_millimes: item.lineTotalMillimes,
      })
      .select('id')
      .single();

    if (itemError || !orderItem) {
      throw new AppError(500, 'ORDER_FAILED', 'Impossible d’enregistrer les articles.');
    }

    const customizations = Object.entries(item.customizations ?? {}).filter(([, value]) => value);
    if (customizations.length) {
      await client.from('order_item_customizations').insert(
        customizations.map(([fieldKey, value]) => {
          const isFile = value.startsWith('/uploads/') || /^https?:\/\//.test(value);
          return {
            order_item_id: orderItem.id,
            field_key: fieldKey,
            field_label_fr: fieldKey,
            field_label_en: fieldKey,
            value_text: isFile ? null : value,
            file_path: isFile ? value : null,
          };
        }),
      );
    }

    const nextStock = Math.max(0, detail.stockQuantity - item.quantity);
    if (detail.stockQuantity < item.quantity) {
      throw new AppError(400, 'INSUFFICIENT_STOCK', 'Stock insuffisant pour finaliser la commande.');
    }
    await client.from('products').update({ stock_quantity: nextStock }).eq('id', detail.id);
  }

  await client.from('payments').insert({
    order_id: order.id,
    method: 'cash_on_delivery',
    status: 'unpaid',
    amount_millimes: quote.totalMillimes,
  });

  await client.from('notifications').insert({
    audience: 'staff',
    title_fr: `Nouvelle commande ${reference}`,
    title_en: `New order ${reference}`,
    body_fr: `${customer.firstName} ${customer.lastName} — paiement à la livraison.`,
    body_en: `${customer.firstName} ${customer.lastName} — cash on delivery.`,
  });

  return getOrderByReference(reference);
}

export async function placeOrder(input: PlaceOrderRequest, userId?: string): Promise<OrderConfirmation> {
  if (demoOrdersByKey.has(input.idempotencyKey)) {
    const reference = demoOrdersByKey.get(input.idempotencyKey);
    const existing = reference ? demoOrders.get(reference) : undefined;
    if (existing) return existing;
  }

  const quote = await quoteCart({
    items: input.items,
    couponCode: input.couponCode,
    governorateCode: input.customer.governorateCode,
  });

  const phone = normalizeTunisianPhone(input.customer.phone);
  if (!phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  const customer: CheckoutCustomer = { ...input.customer, phone, email: input.customer.email || undefined };

  if (isSupabaseConfigured()) {
    return persistSupabaseOrder(quote, customer, input.idempotencyKey, userId);
  }

  await reserveDemoStock(quote.items);

  const reference = `PJ-2026-${String(demoOrderSeq).padStart(4, '0')}`;
  demoOrderSeq += 1;

  const createdAt = new Date().toISOString();
  const confirmation: DemoOrderRecord = {
    reference,
    status: 'pending',
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'unpaid',
    userId: userId ?? null,
    createdAt,
    customer,
    items: quote.items,
    subtotalMillimes: quote.subtotalMillimes,
    discountMillimes: quote.discountMillimes,
    shippingMillimes: quote.shippingMillimes,
    totalMillimes: quote.totalMillimes,
    couponCode: quote.couponCode,
    history: [{ status: 'pending', createdAt, note: null }],
    internalNotes: null,
    stockRestored: false,
    refundedMillimes: 0,
    files: collectOrderFiles(quote.items),
  };

  demoOrders.set(reference, confirmation);
  demoOrdersByKey.set(input.idempotencyKey, reference);
  demoAdminNotes.push(`Nouvelle commande ${reference}`);
  if (userId) {
    demoUserCarts.set(userId, []);
  }
  return confirmation;
}

export async function getOrderByReference(reference: string): Promise<OrderConfirmation> {
  if (!isSupabaseConfigured()) {
    const order = demoOrders.get(reference);
    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
    }
    return {
      reference: order.reference,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      customer: order.customer,
      items: order.items,
      subtotalMillimes: order.subtotalMillimes,
      discountMillimes: order.discountMillimes,
      shippingMillimes: order.shippingMillimes,
      totalMillimes: order.totalMillimes,
      couponCode: order.couponCode,
    };
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ORDER_UNAVAILABLE', 'La commande est temporairement indisponible.');
  }

  const { data, error } = await client
    .from('orders')
    .select(
      'reference, status, customer_first_name, customer_last_name, customer_phone, customer_email, shipping_governorate_code, shipping_city, shipping_address, shipping_postal_code, delivery_instructions, coupon_code, subtotal_millimes, discount_millimes, shipping_millimes, total_millimes, order_items(product_name_fr, product_name_en, image_path, quantity, unit_price_millimes, line_total_millimes, sku)',
    )
    .eq('reference', reference)
    .maybeSingle();

  if (error || !data) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }

  const items = Array.isArray(data.order_items) ? data.order_items : [];

  return {
    reference: data.reference,
    status: data.status,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'unpaid',
    customer: {
      firstName: data.customer_first_name,
      lastName: data.customer_last_name,
      phone: data.customer_phone,
      email: data.customer_email ?? undefined,
      governorateCode: data.shipping_governorate_code,
      city: data.shipping_city ?? undefined,
      address: data.shipping_address,
      postalCode: data.shipping_postal_code ?? undefined,
      note: data.delivery_instructions ?? undefined,
    },
    items: items.map((item) => ({
      slug: item.sku,
      productId: item.sku,
      nameFr: item.product_name_fr,
      nameEn: item.product_name_en,
      imageSrc: item.image_path ?? '',
      quantity: item.quantity,
      unitPriceMillimes: item.unit_price_millimes,
      lineTotalMillimes: item.line_total_millimes,
    })),
    subtotalMillimes: data.subtotal_millimes,
    discountMillimes: data.discount_millimes,
    shippingMillimes: data.shipping_millimes,
    totalMillimes: data.total_millimes,
    couponCode: data.coupon_code,
  };
}

function collectOrderFiles(items: QuotedCartLine[]): DemoOrderFile[] {
  const files: DemoOrderFile[] = [];
  for (const item of items) {
    for (const value of Object.values(item.customizations ?? {})) {
      if (value.startsWith('/uploads/customizations/') || /^https?:\/\//.test(value)) {
        files.push({ name: value.split('/').pop() ?? value, url: value });
      }
    }
  }
  return files;
}

export function getDemoOrder(reference: string) {
  return demoOrders.get(reference) ?? null;
}

export function deleteDemoOrder(reference: string) {
  const order = demoOrders.get(reference);
  if (!order) {
    return false;
  }
  if (!order.stockRestored) {
    restoreDemoOrderStock(order);
  }
  demoOrders.delete(reference);
  for (const [key, value] of demoOrdersByKey) {
    if (value === reference) {
      demoOrdersByKey.delete(key);
    }
  }
  return true;
}

export function restoreDemoOrderStock(order: DemoOrderRecord) {
  if (order.stockRestored) {
    return order;
  }
  for (const item of order.items) {
    incrementDemoStock(item.productId, item.quantity);
  }
  order.stockRestored = true;
  return order;
}

export async function createDemoOrderFromQuote(input: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  governorateCode: string;
  projectName: string;
  quantity: number;
  unitPriceMillimes: number;
  userId: string | null;
}) {
  const zones = await getShippingZones();
  const zone = zones.find((item) => item.code === input.governorateCode);
  if (!zone) {
    throw new AppError(400, 'GOVERNORATE_INVALID', 'Gouvernorat invalide.');
  }

  const subtotal = input.unitPriceMillimes * input.quantity;
  const shipping =
    zone.freeShippingThresholdMillimes != null && subtotal >= zone.freeShippingThresholdMillimes
      ? 0
      : zone.feeMillimes;
  const reference = `PJ-2026-${String(demoOrderSeq).padStart(4, '0')}`;
  demoOrderSeq += 1;
  const createdAt = new Date().toISOString();

  const order: DemoOrderRecord = {
    reference,
    status: 'pending',
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'unpaid',
    userId: input.userId,
    createdAt,
    customer: {
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      email: input.email,
      governorateCode: input.governorateCode,
      city: 'À confirmer',
      address: 'Adresse à confirmer après devis',
      note: `Commande issue du devis ${input.projectName}`,
    },
    items: [
      {
        slug: 'sur-mesure',
        productId: 'custom-quote',
        nameFr: input.projectName,
        nameEn: input.projectName,
        imageSrc: '/images/categorie-personnalisation.jpg',
        quantity: input.quantity,
        unitPriceMillimes: input.unitPriceMillimes,
        lineTotalMillimes: subtotal,
      },
    ],
    subtotalMillimes: subtotal,
    discountMillimes: 0,
    shippingMillimes: shipping,
    totalMillimes: subtotal + shipping,
    couponCode: null,
    history: [{ status: 'pending', createdAt, note: 'Créée depuis un devis accepté' }],
    internalNotes: null,
    stockRestored: true,
    refundedMillimes: 0,
    files: [],
  };

  demoOrders.set(reference, order);
  return order;
}
