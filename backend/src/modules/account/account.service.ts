import { randomUUID } from 'node:crypto';
import type {
  AddressRequest,
  AuthUser,
  CustomerAddress,
  CustomerOrderDetail,
  CustomerOrderSummary,
  CustomerReview,
  ReviewRequest,
  UpdateProfileRequest,
} from '@printi/shared';
import { normalizeTunisianPhone } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { demoUpdateProfile } from '../auth/demo-auth.js';
import { getProductBySlug } from '../catalog/catalog.service.js';
import { getDemoOrderForUser, listDemoOrdersForUser } from '../commerce/commerce.service.js';
import { getShippingZones } from '../commerce/commerce.service.js';

const demoAddresses = new Map<string, CustomerAddress[]>();
const demoFavorites = new Map<string, string[]>();
const demoReviews: Array<CustomerReview & { userId: string }> = [
  {
    id: 'demo-review-1',
    userId: 'demo-customer',
    productId: 'demo-lampe-lune-3d',
    productSlug: 'lampe-lune-3d',
    productNameFr: 'Lampe Lune 3D',
    productNameEn: '3D Moon Lamp',
    orderReference: 'PJ-2026-AVIS',
    rating: 5,
    comment: 'Lampe très réussie, livraison rapide.',
    status: 'pending',
    createdAt: '2026-12-22T10:00:00.000Z',
  },
];

function requireService() {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ACCOUNT_UNAVAILABLE', 'L’espace client est temporairement indisponible.');
  }
  return client;
}

export async function updateProfile(user: AuthUser, input: UpdateProfileRequest): Promise<AuthUser> {
  const phone = input.phone ? normalizeTunisianPhone(input.phone) : null;
  if (input.phone && !phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  if (!isSupabaseConfigured()) {
    return demoUpdateProfile(user.id, {
      firstName: input.firstName,
      lastName: input.lastName,
      phone,
      locale: input.locale,
    });
  }

  const client = requireService();
  const { error } = await client
    .from('profiles')
    .update({
      first_name: input.firstName,
      last_name: input.lastName,
      phone,
      locale: input.locale ?? user.locale,
    })
    .eq('id', user.id);

  if (error) {
    throw new AppError(500, 'PROFILE_UPDATE_FAILED', 'Impossible de mettre à jour le profil.');
  }

  return {
    ...user,
    firstName: input.firstName,
    lastName: input.lastName,
    phone,
    locale: input.locale ?? user.locale,
  };
}

async function assertGovernorate(code: string) {
  const zones = await getShippingZones();
  if (!zones.some((zone) => zone.code === code)) {
    throw new AppError(400, 'GOVERNORATE_INVALID', 'Gouvernorat invalide.');
  }
}

function mapAddress(row: {
  id: string;
  label: string;
  first_name: string;
  last_name: string;
  phone: string;
  governorate_code: string;
  city: string;
  address_line: string;
  postal_code: string | null;
  is_default: boolean;
}): CustomerAddress {
  return {
    id: row.id,
    label: row.label,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    governorateCode: row.governorate_code,
    city: row.city,
    addressLine: row.address_line,
    postalCode: row.postal_code,
    isDefault: row.is_default,
  };
}

export async function listAddresses(userId: string): Promise<CustomerAddress[]> {
  if (!isSupabaseConfigured()) {
    return demoAddresses.get(userId) ?? [];
  }

  const client = requireService();
  const { data, error } = await client.from('addresses').select('*').eq('user_id', userId).order('created_at');
  if (error) {
    throw new AppError(500, 'ADDRESS_LIST_FAILED', 'Impossible de charger les adresses.');
  }
  return (data ?? []).map(mapAddress);
}

export async function createAddress(userId: string, input: AddressRequest): Promise<CustomerAddress> {
  await assertGovernorate(input.governorateCode);
  const phone = normalizeTunisianPhone(input.phone);
  if (!phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  if (!isSupabaseConfigured()) {
    const current = demoAddresses.get(userId) ?? [];
    const isDefault = input.isDefault || current.length === 0;
    const next = isDefault ? current.map((item) => ({ ...item, isDefault: false })) : current;
    const address: CustomerAddress = {
      id: randomUUID(),
      label: input.label,
      firstName: input.firstName,
      lastName: input.lastName,
      phone,
      governorateCode: input.governorateCode,
      city: input.city,
      addressLine: input.addressLine,
      postalCode: input.postalCode || null,
      isDefault,
    };
    demoAddresses.set(userId, [...next, address]);
    return address;
  }

  const client = requireService();
  if (input.isDefault) {
    await client.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }
  const { data, error } = await client
    .from('addresses')
    .insert({
      user_id: userId,
      label: input.label,
      first_name: input.firstName,
      last_name: input.lastName,
      phone,
      governorate_code: input.governorateCode,
      city: input.city,
      address_line: input.addressLine,
      postal_code: input.postalCode || null,
      is_default: Boolean(input.isDefault),
    })
    .select('*')
    .single();
  if (error || !data) {
    throw new AppError(500, 'ADDRESS_CREATE_FAILED', 'Impossible d’enregistrer l’adresse.');
  }
  return mapAddress(data);
}

export async function updateAddress(userId: string, addressId: string, input: AddressRequest) {
  await assertGovernorate(input.governorateCode);
  const phone = normalizeTunisianPhone(input.phone);
  if (!phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  if (!isSupabaseConfigured()) {
    const current = demoAddresses.get(userId) ?? [];
    const existing = current.find((item) => item.id === addressId);
    if (!existing) {
      throw new AppError(404, 'ADDRESS_NOT_FOUND', 'Adresse introuvable.');
    }
    const next = current.map((item) => {
      if (item.id !== addressId) {
        return input.isDefault ? { ...item, isDefault: false } : item;
      }
      return {
        ...item,
        label: input.label,
        firstName: input.firstName,
        lastName: input.lastName,
        phone,
        governorateCode: input.governorateCode,
        city: input.city,
        addressLine: input.addressLine,
        postalCode: input.postalCode || null,
        isDefault: input.isDefault ?? item.isDefault,
      };
    });
    demoAddresses.set(userId, next);
    return next.find((item) => item.id === addressId)!;
  }

  const client = requireService();
  if (input.isDefault) {
    await client.from('addresses').update({ is_default: false }).eq('user_id', userId);
  }
  const { data, error } = await client
    .from('addresses')
    .update({
      label: input.label,
      first_name: input.firstName,
      last_name: input.lastName,
      phone,
      governorate_code: input.governorateCode,
      city: input.city,
      address_line: input.addressLine,
      postal_code: input.postalCode || null,
      is_default: input.isDefault,
    })
    .eq('id', addressId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'ADDRESS_NOT_FOUND', 'Adresse introuvable.');
  }
  return mapAddress(data);
}

export async function deleteAddress(userId: string, addressId: string) {
  if (!isSupabaseConfigured()) {
    const current = demoAddresses.get(userId) ?? [];
    demoAddresses.set(
      userId,
      current.filter((item) => item.id !== addressId),
    );
    return;
  }

  const client = requireService();
  const { error } = await client.from('addresses').delete().eq('id', addressId).eq('user_id', userId);
  if (error) {
    throw new AppError(500, 'ADDRESS_DELETE_FAILED', 'Impossible de supprimer l’adresse.');
  }
}

export async function listCustomerOrders(userId: string): Promise<CustomerOrderSummary[]> {
  if (!isSupabaseConfigured()) {
    return listDemoOrdersForUser(userId).map((order) => ({
      reference: order.reference,
      status: order.status,
      totalMillimes: order.totalMillimes,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    }));
  }

  const client = requireService();
  const { data, error } = await client
    .from('orders')
    .select('reference, status, total_millimes, created_at, order_items(quantity)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'ORDER_LIST_FAILED', 'Impossible de charger les commandes.');
  }
  return (data ?? []).map((order) => ({
    reference: order.reference,
    status: order.status,
    totalMillimes: order.total_millimes,
    createdAt: order.created_at,
    itemCount: Array.isArray(order.order_items)
      ? order.order_items.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0)
      : 0,
  }));
}

export async function getCustomerOrder(userId: string, reference: string): Promise<CustomerOrderDetail> {
  if (!isSupabaseConfigured()) {
    const order = getDemoOrderForUser(userId, reference);
    if (!order) {
      throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
    }
    return order;
  }

  const client = requireService();
  const { data, error } = await client
    .from('orders')
    .select(
      'id, reference, status, payment_status, created_at, customer_first_name, customer_last_name, customer_phone, customer_email, shipping_governorate_code, shipping_city, shipping_address, shipping_postal_code, delivery_instructions, coupon_code, subtotal_millimes, discount_millimes, shipping_millimes, total_millimes, order_items(product_id, product_name_fr, product_name_en, image_path, quantity, unit_price_millimes, line_total_millimes, sku), order_status_history(to_status, created_at, note)',
    )
    .eq('user_id', userId)
    .eq('reference', reference)
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }

  const items = Array.isArray(data.order_items) ? data.order_items : [];
  const history = Array.isArray(data.order_status_history) ? data.order_status_history : [];

  return {
    reference: data.reference,
    status: data.status,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: data.payment_status,
    createdAt: data.created_at,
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
      productId: item.product_id ?? item.sku,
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
    history: history.map((event) => ({
      status: event.to_status,
      createdAt: event.created_at,
      note: event.note,
    })),
  };
}

export async function listFavorites(userId: string) {
  if (!isSupabaseConfigured()) {
    return demoFavorites.get(userId) ?? [];
  }
  const client = requireService();
  const { data, error } = await client.from('favorites').select('product_id').eq('user_id', userId);
  if (error) {
    throw new AppError(500, 'FAVORITES_FAILED', 'Impossible de charger les favoris.');
  }
  return (data ?? []).map((row) => row.product_id as string);
}

export async function mergeFavorites(userId: string, productIds: string[]) {
  const current = await listFavorites(userId);
  const merged = [...new Set([...current, ...productIds])];
  if (!isSupabaseConfigured()) {
    demoFavorites.set(userId, merged);
    return merged;
  }
  const client = requireService();
  if (productIds.length) {
    await client.from('favorites').upsert(productIds.map((productId) => ({ user_id: userId, product_id: productId })));
  }
  return listFavorites(userId);
}

export async function addFavorite(userId: string, productId: string) {
  const current = await listFavorites(userId);
  if (current.includes(productId)) {
    return current;
  }
  if (!isSupabaseConfigured()) {
    const next = [...current, productId];
    demoFavorites.set(userId, next);
    return next;
  }
  const client = requireService();
  await client.from('favorites').upsert({ user_id: userId, product_id: productId });
  return listFavorites(userId);
}

export async function removeFavorite(userId: string, productId: string) {
  if (!isSupabaseConfigured()) {
    const next = (demoFavorites.get(userId) ?? []).filter((id) => id !== productId);
    demoFavorites.set(userId, next);
    return next;
  }
  const client = requireService();
  await client.from('favorites').delete().eq('user_id', userId).eq('product_id', productId);
  return listFavorites(userId);
}

export function listAllDemoReviews() {
  return [...demoReviews];
}

export function updateDemoReviewStatus(id: string, status: CustomerReview['status']) {
  const review = demoReviews.find((item) => item.id === id);
  if (!review) {
    return null;
  }
  review.status = status;
  return review;
}

export async function listReviews(userId: string): Promise<CustomerReview[]> {
  if (!isSupabaseConfigured()) {
    return demoReviews.filter((review) => review.userId === userId);
  }
  const client = requireService();
  const { data, error } = await client
    .from('reviews')
    .select('id, product_id, order_id, rating, comment, status, created_at, products(slug, name_fr, name_en), orders(reference)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'REVIEWS_FAILED', 'Impossible de charger les avis.');
  }
  return (data ?? []).map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products;
    const order = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    return {
      id: row.id,
      productId: row.product_id,
      productSlug: product?.slug ?? '',
      productNameFr: product?.name_fr ?? '',
      productNameEn: product?.name_en ?? '',
      orderReference: order?.reference ?? '',
      rating: row.rating,
      comment: row.comment,
      status: row.status,
      createdAt: row.created_at,
    };
  });
}

export async function createReview(userId: string, input: ReviewRequest): Promise<CustomerReview> {
  const order = await getCustomerOrder(userId, input.orderReference);
  if (order.status !== 'delivered') {
    throw new AppError(400, 'REVIEW_NOT_ALLOWED', 'Un avis est possible uniquement après livraison.');
  }

  const product = await getProductBySlug(input.productSlug);
  const ordered = order.items.some((item) => item.productId === product.id || item.slug === product.slug);
  if (!ordered) {
    throw new AppError(400, 'REVIEW_PRODUCT_MISMATCH', 'Ce produit ne fait pas partie de la commande.');
  }

  if (!isSupabaseConfigured()) {
    const exists = demoReviews.some(
      (review) =>
        review.userId === userId &&
        review.orderReference === input.orderReference &&
        review.productId === product.id,
    );
    if (exists) {
      throw new AppError(409, 'REVIEW_EXISTS', 'Un avis existe déjà pour ce produit.');
    }
    const review: CustomerReview & { userId: string } = {
      id: randomUUID(),
      userId,
      productId: product.id,
      productSlug: product.slug,
      productNameFr: product.nameFr,
      productNameEn: product.nameEn,
      orderReference: input.orderReference,
      rating: input.rating,
      comment: input.comment || null,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    demoReviews.push(review);
    return review;
  }

  const client = requireService();
  const { data: orderRow } = await client.from('orders').select('id').eq('reference', input.orderReference).maybeSingle();
  if (!orderRow) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Commande introuvable.');
  }
  const { data, error } = await client
    .from('reviews')
    .insert({
      product_id: product.id,
      user_id: userId,
      order_id: orderRow.id,
      rating: input.rating,
      comment: input.comment || null,
      status: 'pending',
    })
    .select('id, created_at, status')
    .single();
  if (error || !data) {
    throw new AppError(409, 'REVIEW_EXISTS', 'Un avis existe déjà pour ce produit.');
  }
  return {
    id: data.id,
    productId: product.id,
    productSlug: product.slug,
    productNameFr: product.nameFr,
    productNameEn: product.nameEn,
    orderReference: input.orderReference,
    rating: input.rating,
    comment: input.comment || null,
    status: data.status,
    createdAt: data.created_at,
  };
}
