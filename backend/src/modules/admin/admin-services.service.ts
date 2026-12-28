import { existsSync, readFileSync } from 'node:fs';
import type {
  AdminNfcLink,
  AdminQuoteListItem,
  AdminQuoteUpdate,
  AdminReview,
  AdminUserRow,
  AppRole,
  NfcJobStatus,
  PublicSiteContent,
  QuoteRequestDetail,
  QuoteStatus,
  SiteBanner,
  SiteBannerInput,
  SiteFaq,
  SiteFaqInput,
  SiteSettings,
} from '@printi/shared';
import QRCode from 'qrcode';
import { AppError } from '../../middlewares/error-handler.js';
import { env } from '../../config/env.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { listAllDemoReviews, updateDemoReviewStatus } from '../account/account.service.js';
import { listDemoUsers, updateDemoUserRoles } from '../auth/demo-auth.js';
import { createDemoOrderFromQuote, getShippingZones } from '../commerce/commerce.service.js';
import {
  deleteDemoQuote,
  getDemoQuoteRecord,
  listDemoQuoteRecords,
  toDemoQuoteDetail,
} from '../quotes/quotes.service.js';
import { decodeUploadFilename } from '../quotes/quote-files.js';
import { buildSimplePdf } from './admin-pdf.js';
import {
  getDemoSettings,
  listDemoBanners,
  listDemoFaqs,
  updateDemoSettings,
  upsertDemoBanner,
  upsertDemoFaq,
} from './demo-content.js';
import {
  createDemoNfcLink,
  listDemoNfcJobs,
  listDemoNfcLinks,
  resolveDemoNfcLink,
  updateDemoNfcJob,
  updateDemoNfcLink,
} from './demo-nfc.js';
import { listDemoNotifications, markDemoNotificationRead } from './demo-notifications.js';

function requireService() {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'ADMIN_UNAVAILABLE', 'L’administration est temporairement indisponible.');
  }
  return client;
}

function publicNfcUrl(code: string) {
  return `${env.FRONTEND_URL.replace(/\/$/, '')}/n/${code}`;
}

async function withQr(link: Omit<AdminNfcLink, 'publicUrl' | 'qrSvg'>): Promise<AdminNfcLink> {
  const publicUrl = publicNfcUrl(link.code);
  return {
    ...link,
    publicUrl,
    qrSvg: await QRCode.toString(publicUrl, { type: 'svg', margin: 1, width: 192 }),
  };
}

function assertHttps(url: string) {
  if (!url.startsWith('https://')) {
    throw new AppError(400, 'INVALID_URL', 'Le lien de destination doit commencer par https://');
  }
}

export async function listAdminQuotes(): Promise<AdminQuoteListItem[]> {
  if (!isSupabaseConfigured()) {
    return listDemoQuoteRecords().map((quote) => ({
      reference: quote.reference,
      customerName: `${quote.firstName} ${quote.lastName}`,
      projectName: quote.projectName,
      description: quote.description,
      status: quote.status,
      createdAt: quote.createdAt,
    }));
  }

  const client = requireService();
  const { data, error } = await client
    .from('quote_requests')
    .select('id, first_name, last_name, project_name, description, status, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'QUOTES_FAILED', 'Impossible de charger les devis.');
  }
  return (data ?? []).map((row) => ({
    reference: row.id,
    customerName: `${row.first_name} ${row.last_name}`,
    projectName: row.project_name,
    description: row.description,
    status: row.status as QuoteStatus,
    createdAt: row.created_at,
  }));
}

export async function getAdminQuote(reference: string): Promise<QuoteRequestDetail> {
  if (!isSupabaseConfigured()) {
    const quote = toDemoQuoteDetail(reference);
    if (!quote) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    return quote;
  }

  const client = requireService();
  const { data, error } = await client
    .from('quote_requests')
    .select('*, quote_files(*), quotes(*)')
    .eq('id', reference)
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
  }
  const offer = Array.isArray(data.quotes) ? data.quotes[0] : data.quotes;
  return {
    reference: data.id,
    status: data.status,
    firstName: data.first_name,
    lastName: data.last_name,
    phone: data.phone,
    email: data.email,
    governorateCode: data.governorate_code,
    city: data.city ?? null,
    address: data.address ?? null,
    projectName: data.project_name,
    description: data.description,
    dimensions: data.dimensions,
    materialSlug: data.material_slug,
    colorSlug: data.color_slug,
    quantity: data.quantity,
    budgetMillimes: data.budget_millimes,
    desiredDate: data.desired_date,
    files: (data.quote_files ?? []).map((file: { id: string; original_name: string; mime_type: string; size_bytes: number }) => ({
      id: file.id,
      originalName: decodeUploadFilename(file.original_name),
      mimeType: file.mime_type,
      sizeBytes: file.size_bytes,
    })),
    offer: offer
      ? {
          priceMillimes: offer.price_millimes,
          delayDays: offer.delay_days,
          adminComment: offer.admin_comment,
        }
      : null,
    createdAt: data.created_at,
  };
}

export async function updateAdminQuote(reference: string, input: AdminQuoteUpdate) {
  if (!isSupabaseConfigured()) {
    const quote = getDemoQuoteRecord(reference);
    if (!quote) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    if (input.status) {
      quote.status = input.status;
    }
    if (input.priceMillimes !== undefined || input.delayDays !== undefined || input.adminComment !== undefined) {
      quote.offer = {
        priceMillimes: input.priceMillimes ?? quote.offer?.priceMillimes ?? null,
        delayDays: input.delayDays ?? quote.offer?.delayDays ?? null,
        adminComment: input.adminComment ?? quote.offer?.adminComment ?? null,
      };
      if (!input.status && quote.offer.priceMillimes != null) {
        quote.status = 'quote_sent';
      }
    }
    return toDemoQuoteDetail(reference);
  }

  const client = requireService();
  if (input.status) {
    await client.from('quote_requests').update({ status: input.status }).eq('id', reference);
  }
  if (input.priceMillimes !== undefined || input.delayDays !== undefined || input.adminComment !== undefined) {
    await client.from('quotes').upsert({
      quote_request_id: reference,
      price_millimes: input.priceMillimes ?? null,
      delay_days: input.delayDays ?? null,
      admin_comment: input.adminComment ?? null,
    });
    if (!input.status) {
      await client.from('quote_requests').update({ status: 'quote_sent' }).eq('id', reference);
    }
  }
  return getAdminQuote(reference);
}

export async function deleteAdminQuote(reference: string) {
  if (!isSupabaseConfigured()) {
    if (!deleteDemoQuote(reference)) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    return;
  }

  const client = requireService();
  const { data: files } = await client.from('quote_files').select('storage_path').eq('quote_request_id', reference);
  const storagePaths = (files ?? [])
    .map((file) => file.storage_path)
    .filter((storagePath) => storagePath && !storagePath.includes('\\') && !storagePath.startsWith('/'));
  if (storagePaths.length) {
    await client.storage.from('quote-files').remove(storagePaths);
  }
  const { error } = await client.from('quote_requests').delete().eq('id', reference);
  if (error) {
    throw new AppError(500, 'QUOTE_DELETE_FAILED', 'Impossible de supprimer la demande.');
  }
}

export async function convertAdminQuote(reference: string) {
  const quote = await getAdminQuote(reference);
  if (quote.status !== 'accepted') {
    throw new AppError(400, 'QUOTE_NOT_ACCEPTED', 'Le devis doit être accepté avant conversion.');
  }
  if (!quote.offer?.priceMillimes) {
    throw new AppError(400, 'QUOTE_PRICE_REQUIRED', 'Indiquez un prix avant de convertir le devis.');
  }

  if (!isSupabaseConfigured()) {
    const record = getDemoQuoteRecord(reference);
    const order = await createDemoOrderFromQuote({
      firstName: quote.firstName,
      lastName: quote.lastName,
      phone: quote.phone,
      email: quote.email,
      governorateCode: quote.governorateCode,
      projectName: quote.projectName,
      quantity: quote.quantity,
      unitPriceMillimes: quote.offer.priceMillimes,
      userId: record?.userId ?? null,
    });
    if (record) {
      record.status = 'converted';
    }
    return { quote: await getAdminQuote(reference), orderReference: order.reference };
  }

  const client = requireService();
  const zones = await getShippingZones();
  const zone = zones.find((item) => item.code === quote.governorateCode);
  const shipping = zone?.feeMillimes ?? 0;
  const subtotal = quote.offer.priceMillimes * quote.quantity;
  const orderReference = `PJ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const { data: order, error } = await client
    .from('orders')
    .insert({
      reference: orderReference,
      idempotency_key: `quote-${reference}`,
      status: 'pending',
      payment_status: 'unpaid',
      customer_first_name: quote.firstName,
      customer_last_name: quote.lastName,
      customer_phone: quote.phone,
      customer_email: quote.email,
      shipping_governorate_code: quote.governorateCode,
      shipping_city: quote.city || 'À confirmer',
      shipping_address: quote.address || 'Adresse à confirmer après devis',
      subtotal_millimes: subtotal,
      shipping_millimes: shipping,
      total_millimes: subtotal + shipping,
    })
    .select('id, reference')
    .single();
  if (error || !order) {
    throw new AppError(500, 'ORDER_FAILED', 'Impossible de convertir le devis.');
  }
  await client.from('order_items').insert({
    order_id: order.id,
    product_name_fr: quote.projectName,
    product_name_en: quote.projectName,
    sku: 'SUR-MESURE',
    quantity: quote.quantity,
    unit_price_millimes: quote.offer.priceMillimes,
    line_total_millimes: subtotal,
  });
  await client.from('quote_requests').update({ status: 'converted' }).eq('id', reference);
  await client.from('quotes').update({ converted_order_id: order.id }).eq('quote_request_id', reference);
  return { quote: await getAdminQuote(reference), orderReference: order.reference };
}

export async function buildAdminQuotePdf(reference: string) {
  const quote = await getAdminQuote(reference);
  return buildSimplePdf(`Devis ${quote.reference}`, [
    `${quote.firstName} ${quote.lastName}`,
    quote.projectName,
    quote.description,
    `Quantite: ${quote.quantity}`,
    `Prix: ${quote.offer?.priceMillimes ?? 0} millimes`,
    `Delai: ${quote.offer?.delayDays ?? '-'} jours`,
    quote.offer?.adminComment ?? '',
  ]);
}

export async function getAdminQuoteFile(reference: string, fileId: string) {
  if (!isSupabaseConfigured()) {
    const quote = getDemoQuoteRecord(reference);
    const file = quote?.storedFiles.find((item) => item.id === fileId);
    if (!file) {
      throw new AppError(404, 'FILE_NOT_FOUND', 'Fichier introuvable.');
    }
    return { buffer: readFileSync(file.storagePath), mimeType: file.mimeType, name: decodeUploadFilename(file.originalName) };
  }

  const client = requireService();
  const { data, error } = await client
    .from('quote_files')
    .select('storage_path, original_name, mime_type')
    .eq('id', fileId)
    .eq('quote_request_id', reference)
    .maybeSingle();
  if (error || !data) {
    throw new AppError(404, 'FILE_NOT_FOUND', 'Fichier introuvable.');
  }
  if (existsSync(data.storage_path)) {
    return { buffer: readFileSync(data.storage_path), mimeType: data.mime_type, name: decodeUploadFilename(data.original_name) };
  }
  const downloaded = await client.storage.from('quote-files').download(data.storage_path);
  if (downloaded.error || !downloaded.data) {
    throw new AppError(404, 'FILE_NOT_FOUND', 'Fichier introuvable.');
  }
  return {
    buffer: Buffer.from(await downloaded.data.arrayBuffer()),
    mimeType: data.mime_type,
    name: decodeUploadFilename(data.original_name),
  };
}

export async function listAdminNfcJobs() {
  if (!isSupabaseConfigured()) {
    return listDemoNfcJobs();
  }
  const client = requireService();
  const { data, error } = await client
    .from('nfc_jobs')
    .select('id, support_type, link_to_program, logo_path, custom_text, status, order_items(orders(reference, customer_first_name, customer_last_name))');
  if (error) {
    throw new AppError(500, 'NFC_FAILED', 'Impossible de charger les travaux NFC.');
  }
  return (data ?? []).map((row) => {
    const item = Array.isArray(row.order_items) ? row.order_items[0] : row.order_items;
    const order = item && (Array.isArray(item.orders) ? item.orders[0] : item.orders);
    return {
      id: row.id,
      orderReference: order?.reference ?? '',
      customerName: `${order?.customer_first_name ?? ''} ${order?.customer_last_name ?? ''}`.trim(),
      supportType: row.support_type,
      linkToProgram: row.link_to_program,
      logoPath: row.logo_path,
      customText: row.custom_text,
      status: row.status,
    };
  });
}

export async function updateAdminNfcJob(id: string, status: NfcJobStatus, linkToProgram?: string | null) {
  if (linkToProgram) {
    assertHttps(linkToProgram);
  }
  if (!isSupabaseConfigured()) {
    const job = updateDemoNfcJob(id, status, linkToProgram);
    if (!job) {
      throw new AppError(404, 'NFC_JOB_NOT_FOUND', 'Travail NFC introuvable.');
    }
    return job;
  }
  const client = requireService();
  const { error } = await client.from('nfc_jobs').update({ status, link_to_program: linkToProgram ?? null }).eq('id', id);
  if (error) {
    throw new AppError(500, 'NFC_FAILED', 'Impossible de mettre à jour le travail NFC.');
  }
  return (await listAdminNfcJobs()).find((job) => job.id === id);
}

export async function listAdminNfcLinks() {
  if (!isSupabaseConfigured()) {
    return Promise.all(listDemoNfcLinks().map((link) => withQr(link)));
  }
  const client = requireService();
  const { data, error } = await client.from('nfc_links').select('id, code, destination_url, is_active, scan_count');
  if (error) {
    throw new AppError(500, 'NFC_FAILED', 'Impossible de charger les liens NFC.');
  }
  return Promise.all(
    (data ?? []).map((row) =>
      withQr({
        id: row.id,
        code: row.code,
        destinationUrl: row.destination_url,
        isActive: row.is_active,
        scanCount: row.scan_count,
      }),
    ),
  );
}

export async function createAdminNfcLink(destinationUrl: string) {
  assertHttps(destinationUrl);
  if (!isSupabaseConfigured()) {
    return withQr(createDemoNfcLink(destinationUrl));
  }
  const client = requireService();
  const code = `PJ${Date.now().toString().slice(-6)}`;
  const { data, error } = await client
    .from('nfc_links')
    .insert({ code, destination_url: destinationUrl, is_active: true })
    .select('id, code, destination_url, is_active, scan_count')
    .single();
  if (error || !data) {
    throw new AppError(500, 'NFC_FAILED', 'Impossible de créer le lien NFC.');
  }
  return withQr({
    id: data.id,
    code: data.code,
    destinationUrl: data.destination_url,
    isActive: data.is_active,
    scanCount: data.scan_count,
  });
}

export async function updateAdminNfcLink(
  id: string,
  input: { destinationUrl?: string | undefined; isActive?: boolean | undefined },
) {
  if (input.destinationUrl) {
    assertHttps(input.destinationUrl);
  }
  if (!isSupabaseConfigured()) {
    const link = updateDemoNfcLink(id, input);
    if (!link) {
      throw new AppError(404, 'NFC_LINK_NOT_FOUND', 'Lien NFC introuvable.');
    }
    return withQr(link);
  }
  const client = requireService();
  const { error } = await client
    .from('nfc_links')
    .update({
      destination_url: input.destinationUrl,
      is_active: input.isActive,
    })
    .eq('id', id);
  if (error) {
    throw new AppError(500, 'NFC_FAILED', 'Impossible de mettre à jour le lien NFC.');
  }
  return (await listAdminNfcLinks()).find((link) => link.id === id);
}

export async function resolvePublicNfcLink(code: string) {
  if (!isSupabaseConfigured()) {
    const link = resolveDemoNfcLink(code);
    if (!link) {
      throw new AppError(404, 'NFC_LINK_NOT_FOUND', 'Lien NFC introuvable.');
    }
    return { destinationUrl: link.destinationUrl, code: link.code };
  }
  const client = requireService();
  const { data } = await client.from('nfc_links').select('id, code, destination_url, is_active, scan_count').eq('code', code).maybeSingle();
  if (!data || !data.is_active) {
    throw new AppError(404, 'NFC_LINK_NOT_FOUND', 'Lien NFC introuvable.');
  }
  await client.from('nfc_links').update({ scan_count: data.scan_count + 1 }).eq('id', data.id);
  await client.from('nfc_scan_events').insert({ nfc_link_id: data.id });
  return { destinationUrl: data.destination_url, code: data.code };
}

export async function listAdminReviews(): Promise<AdminReview[]> {
  if (!isSupabaseConfigured()) {
    return listAllDemoReviews().map((review) => ({
      ...review,
      customerName: 'Amira Ben Salah',
    }));
  }
  const client = requireService();
  const { data, error } = await client
    .from('reviews')
    .select('id, product_id, order_id, rating, comment, status, created_at, products(slug, name_fr, name_en), orders(reference), profiles(first_name, last_name)')
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'REVIEWS_FAILED', 'Impossible de charger les avis.');
  }
  return (data ?? []).map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products;
    const order = Array.isArray(row.orders) ? row.orders[0] : row.orders;
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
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
      customerName: `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim(),
    };
  });
}

export async function updateAdminReview(id: string, status: AdminReview['status']) {
  if (!isSupabaseConfigured()) {
    const review = updateDemoReviewStatus(id, status);
    if (!review) {
      throw new AppError(404, 'REVIEW_NOT_FOUND', 'Avis introuvable.');
    }
    return { ...review, customerName: 'Amira Ben Salah' };
  }
  const client = requireService();
  const { error } = await client.from('reviews').update({ status }).eq('id', id);
  if (error) {
    throw new AppError(500, 'REVIEWS_FAILED', 'Impossible de modérer l’avis.');
  }
  return (await listAdminReviews()).find((review) => review.id === id);
}

export async function listAdminNotifications() {
  if (!isSupabaseConfigured()) {
    return listDemoNotifications();
  }
  const client = requireService();
  const { data, error } = await client
    .from('notifications')
    .select('id, title_fr, title_en, body_fr, body_en, is_read, created_at')
    .eq('audience', 'staff')
    .order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'NOTIFICATIONS_FAILED', 'Impossible de charger les notifications.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    titleFr: row.title_fr,
    titleEn: row.title_en,
    bodyFr: row.body_fr,
    bodyEn: row.body_en,
    isRead: row.is_read,
    createdAt: row.created_at,
  }));
}

export async function markAdminNotificationRead(id: string) {
  if (!isSupabaseConfigured()) {
    const item = markDemoNotificationRead(id);
    if (!item) {
      throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification introuvable.');
    }
    return item;
  }
  const client = requireService();
  await client.from('notifications').update({ is_read: true }).eq('id', id);
  return (await listAdminNotifications()).find((item) => item.id === id);
}

export async function listAdminBanners(): Promise<SiteBanner[]> {
  if (!isSupabaseConfigured()) {
    return listDemoBanners();
  }
  const client = requireService();
  const { data, error } = await client.from('banners').select('*').order('sort_order');
  if (error) {
    throw new AppError(500, 'CONTENT_FAILED', 'Impossible de charger les bannières.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    titleFr: row.title_fr,
    titleEn: row.title_en,
    subtitleFr: row.subtitle_fr,
    subtitleEn: row.subtitle_en,
    imagePath: row.image_path,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  }));
}

export async function saveAdminBanner(input: SiteBannerInput) {
  if (!isSupabaseConfigured()) {
    const banner = upsertDemoBanner(input);
    if (!banner) {
      throw new AppError(404, 'BANNER_NOT_FOUND', 'Bannière introuvable.');
    }
    return banner;
  }
  const client = requireService();
  const payload = {
    title_fr: input.titleFr,
    title_en: input.titleEn,
    subtitle_fr: input.subtitleFr ?? null,
    subtitle_en: input.subtitleEn ?? null,
    is_active: input.isActive ?? true,
    sort_order: input.sortOrder ?? 0,
  };
  if (input.id) {
    await client.from('banners').update(payload).eq('id', input.id);
    return (await listAdminBanners()).find((banner) => banner.id === input.id);
  }
  const { data } = await client.from('banners').insert(payload).select('id').single();
  return (await listAdminBanners()).find((banner) => banner.id === data?.id);
}

export async function listAdminFaqs(): Promise<SiteFaq[]> {
  if (!isSupabaseConfigured()) {
    return listDemoFaqs();
  }
  const client = requireService();
  const { data, error } = await client.from('faqs').select('*').order('sort_order');
  if (error) {
    throw new AppError(500, 'CONTENT_FAILED', 'Impossible de charger la FAQ.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    questionFr: row.question_fr,
    questionEn: row.question_en,
    answerFr: row.answer_fr,
    answerEn: row.answer_en,
    sortOrder: row.sort_order,
    isPublished: row.is_published,
  }));
}

export async function saveAdminFaq(input: SiteFaqInput) {
  if (!isSupabaseConfigured()) {
    const faq = upsertDemoFaq(input);
    if (!faq) {
      throw new AppError(404, 'FAQ_NOT_FOUND', 'Question introuvable.');
    }
    return faq;
  }
  const client = requireService();
  const payload = {
    question_fr: input.questionFr,
    question_en: input.questionEn,
    answer_fr: input.answerFr,
    answer_en: input.answerEn,
    sort_order: input.sortOrder ?? 0,
    is_published: input.isPublished ?? true,
  };
  if (input.id) {
    await client.from('faqs').update(payload).eq('id', input.id);
    return (await listAdminFaqs()).find((faq) => faq.id === input.id);
  }
  const { data } = await client.from('faqs').insert(payload).select('id').single();
  return (await listAdminFaqs()).find((faq) => faq.id === data?.id);
}

export async function getAdminSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return getDemoSettings();
  }
  const client = requireService();
  const { data } = await client.from('site_settings').select('key, value');
  const map = new Map((data ?? []).map((row) => [row.key, row.value]));
  return {
    shopName: String(map.get('shopName') ?? map.get('store_name') ?? 'Printi_el_Jaw'),
    contactEmail: String(map.get('contactEmail') ?? map.get('contact_email') ?? 'printieljaw0013d@gmail.com'),
    contactPhone: String(map.get('contactPhone') ?? ''),
    whatsapp: String(map.get('whatsapp') ?? ''),
    customPrintPriceMillimes: Number(map.get('customPrintPriceMillimes') ?? 25000),
  };
}

export async function updateAdminSettings(input: SiteSettings) {
  if (!isSupabaseConfigured()) {
    return updateDemoSettings(input);
  }
  const client = requireService();
  for (const [key, value] of Object.entries(input)) {
    await client.from('site_settings').upsert({ key, value, is_public: true });
  }
  return getAdminSettings();
}

export async function getPublicContent(): Promise<PublicSiteContent> {
  const banners = await listAdminBanners();
  const faqs = (await listAdminFaqs()).filter((faq) => faq.isPublished);
  return {
    banner: banners.find((banner) => banner.isActive) ?? null,
    faqs,
    settings: await getAdminSettings(),
  };
}

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  if (!isSupabaseConfigured()) {
    return listDemoUsers();
  }
  const client = requireService();
  const { data, error } = await client
    .from('profiles')
    .select('id, email, first_name, last_name, phone, user_roles(roles(code))');
  if (error) {
    throw new AppError(500, 'USERS_FAILED', 'Impossible de charger les utilisateurs.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    roles: (row.user_roles ?? []).map((item: { roles: { code: string } | { code: string }[] | null }) => {
      const role = Array.isArray(item.roles) ? item.roles[0] : item.roles;
      return role?.code ?? 'customer';
    }),
  }));
}

export async function updateAdminUserRoles(id: string, roles: AppRole[]) {
  if (!isSupabaseConfigured()) {
    const user = updateDemoUserRoles(id, roles);
    if (!user) {
      throw new AppError(404, 'USER_NOT_FOUND', 'Utilisateur introuvable.');
    }
    return user;
  }
  const client = requireService();
  const { data: roleRows, error } = await client.from('roles').select('id, code').in('code', roles);
  if (error || !roleRows?.length) {
    throw new AppError(400, 'ROLE_INVALID', 'Rôle invalide.');
  }
  await client.from('user_roles').delete().eq('user_id', id);
  await client.from('user_roles').insert(roleRows.map((role) => ({ user_id: id, role_id: role.id })));
  return (await listAdminUsers()).find((user) => user.id === id);
}
