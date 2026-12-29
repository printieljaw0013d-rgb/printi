import { randomUUID } from 'node:crypto';
import type { CreateQuoteRequest, QuoteRequestDetail, QuoteRequestSummary, QuoteStatus } from '@printi/shared';
import { normalizeTunisianPhone } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { getShippingZones } from '../commerce/commerce.service.js';
import { decodeUploadFilename, storeQuoteFile, validateQuoteFiles, type IncomingQuoteFile } from './quote-files.js';

interface DemoQuote extends QuoteRequestDetail {
  userId: string | null;
  storedFiles: Array<QuoteRequestDetail['files'][number] & { storagePath: string }>;
}

const demoQuotes = new Map<string, DemoQuote>();
let demoQuoteSeq = 1;

function seedDemoQuote() {
  if (demoQuotes.has('DV-2026-DEMO')) {
    return;
  }
  demoQuotes.set('DV-2026-DEMO', {
    reference: 'DV-2026-DEMO',
    userId: 'demo-customer',
    status: 'quote_sent',
    firstName: 'Amira',
    lastName: 'Ben Salah',
    phone: '+21620123456',
    email: 'client@printi.tn',
    governorateCode: 'tunis',
    city: 'Tunis',
    address: '12 rue de Marseille',
    projectName: 'Support mural logo',
    description: 'Je souhaite un support mural avec le logo de mon commerce.',
    dimensions: '20x12x4 cm',
    materialSlug: 'pla',
    colorSlug: 'orange',
    quantity: 2,
    budgetMillimes: 80000,
    desiredDate: '2027-01-15',
    files: [],
    storedFiles: [],
    offer: {
      priceMillimes: 75000,
      delayDays: 7,
      adminComment: 'Fabrication en PLA orange, délai de 7 jours.',
    },
    createdAt: '2026-12-21T09:00:00.000Z',
  });
}

seedDemoQuote();

export function listAllDemoQuotes() {
  return [...demoQuotes.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function toDetail(quote: DemoQuote): QuoteRequestDetail {
  return {
    reference: quote.reference,
    status: quote.status,
    firstName: quote.firstName,
    lastName: quote.lastName,
    phone: quote.phone,
    email: quote.email,
    governorateCode: quote.governorateCode,
    city: quote.city,
    address: quote.address,
    projectName: quote.projectName,
    description: quote.description,
    dimensions: quote.dimensions,
    materialSlug: quote.materialSlug,
    colorSlug: quote.colorSlug,
    quantity: quote.quantity,
    budgetMillimes: quote.budgetMillimes,
    desiredDate: quote.desiredDate,
    files: quote.files,
    offer: quote.offer,
    createdAt: quote.createdAt,
  };
}

async function assertGovernorate(code: string) {
  const zones = await getShippingZones();
  if (!zones.some((zone) => zone.code === code)) {
    throw new AppError(400, 'GOVERNORATE_INVALID', 'Gouvernorat invalide.');
  }
}

async function getFixedCustomPrice() {
  if (!isSupabaseConfigured()) {
    const { getDemoSettings } = await import('../admin/demo-content.js');
    return getDemoSettings().customPrintPriceMillimes;
  }
  const client = createServiceClient();
  if (!client) {
    return 25000;
  }
  const { data } = await client.from('site_settings').select('value').eq('key', 'customPrintPriceMillimes').maybeSingle();
  return Number(data?.value ?? 25000);
}

export async function createQuoteRequest(
  input: CreateQuoteRequest,
  files: IncomingQuoteFile[],
  userId?: string,
): Promise<QuoteRequestDetail> {
  await assertGovernorate(input.governorateCode);
  validateQuoteFiles(files);

  const phone = normalizeTunisianPhone(input.phone);
  if (!phone) {
    throw new AppError(400, 'INVALID_PHONE', 'Le téléphone doit contenir 8 chiffres tunisiens.');
  }

  const fixedPrice = await getFixedCustomPrice();
  const projectName = input.projectName?.trim() || 'Sur mesure';

  if (!isSupabaseConfigured()) {
    const reference = `DV-2026-${String(demoQuoteSeq).padStart(4, '0')}`;
    demoQuoteSeq += 1;
    const storedFiles = files.map((file) => {
      const storagePath = storeQuoteFile(reference, file);
      return {
        id: randomUUID(),
        originalName: file.originalname,
        mimeType: file.mimetype || 'application/octet-stream',
        sizeBytes: file.size,
        storagePath,
      };
    });
    const detail: DemoQuote = {
      reference,
      userId: userId ?? null,
      status: 'new',
      firstName: input.firstName,
      lastName: input.lastName,
      phone,
      email: input.email.toLowerCase(),
      governorateCode: input.governorateCode,
      city: input.city?.trim() || null,
      address: input.address?.trim() || null,
      projectName,
      description: input.description,
      dimensions: input.dimensions || null,
      materialSlug: input.materialSlug || null,
      colorSlug: input.colorSlug || null,
      quantity: input.quantity ?? 1,
      budgetMillimes: input.budgetMillimes ?? null,
      desiredDate: input.desiredDate || null,
      files: storedFiles.map((file) => ({
        id: file.id,
        originalName: file.originalName,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
      })),
      storedFiles,
      offer: {
        priceMillimes: fixedPrice,
        delayDays: null,
        adminComment: null,
      },
      createdAt: new Date().toISOString(),
    };
    demoQuotes.set(reference, detail);
    return toDetail(detail);
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'QUOTE_UNAVAILABLE', 'Les demandes de devis sont temporairement indisponibles.');
  }

  const { data, error } = await client
    .from('quote_requests')
    .insert({
      user_id: userId ?? null,
      status: 'new',
      first_name: input.firstName,
      last_name: input.lastName,
      phone,
      email: input.email.toLowerCase(),
      governorate_code: input.governorateCode,
      city: input.city?.trim() || null,
      address: input.address?.trim() || null,
      project_name: projectName,
      description: input.description,
      dimensions: input.dimensions || null,
      material_slug: input.materialSlug || null,
      color_slug: input.colorSlug || null,
      quantity: input.quantity ?? 1,
      budget_millimes: input.budgetMillimes ?? null,
      desired_date: input.desiredDate || null,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new AppError(500, 'QUOTE_CREATE_FAILED', 'Impossible d’enregistrer la demande de devis.');
  }

  const storedFiles = [];
  for (const file of files) {
    const extension = file.originalname.split('.').pop()?.toLowerCase() ?? 'jpg';
    const storagePath = `${data.id}/${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error: uploadError } = await client.storage.from('quote-files').upload(storagePath, file.buffer, {
      contentType: extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg',
      upsert: false,
    });
    if (uploadError) {
      throw new AppError(500, 'QUOTE_FILE_FAILED', 'Impossible d’enregistrer la photo de référence.');
    }
    storedFiles.push({
      quote_request_id: data.id,
      storage_path: storagePath,
      original_name: file.originalname,
      mime_type: file.mimetype || 'application/octet-stream',
      size_bytes: file.size,
    });
  }

  if (storedFiles.length) {
    const { error: filesError } = await client.from('quote_files').insert(storedFiles);
    if (filesError) {
      throw new AppError(500, 'QUOTE_FILE_FAILED', 'Impossible d’enregistrer la photo de référence.');
    }
  }

  await client.from('quotes').insert({
    quote_request_id: data.id,
    price_millimes: fixedPrice,
  });

  await client.from('notifications').insert({
    audience: 'staff',
    title_fr: 'Nouvelle demande sur mesure',
    title_en: 'New custom request',
    body_fr: `${input.firstName} ${input.lastName}`,
    body_en: `${input.firstName} ${input.lastName}`,
  });

  return getQuoteByReference(data.id);
}

async function loadSupabaseQuote(reference: string, userId?: string): Promise<QuoteRequestDetail> {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'QUOTE_UNAVAILABLE', 'Les demandes de devis sont temporairement indisponibles.');
  }
  let query = client.from('quote_requests').select('*, quote_files(*), quotes(*)').eq('id', reference);
  if (userId) {
    query = query.eq('user_id', userId);
  }
  const { data, error } = await query.maybeSingle();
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

export async function getQuoteByReference(reference: string): Promise<QuoteRequestDetail> {
  if (!isSupabaseConfigured()) {
    const quote = demoQuotes.get(reference);
    if (!quote) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    return toDetail(quote);
  }

  return loadSupabaseQuote(reference);
}

export async function listQuotesForUser(userId: string): Promise<QuoteRequestSummary[]> {
  if (!isSupabaseConfigured()) {
    return [...demoQuotes.values()]
      .filter((quote) => quote.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((quote) => ({
        reference: quote.reference,
        status: quote.status,
        projectName: quote.projectName,
        createdAt: quote.createdAt,
      }));
  }

  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'QUOTE_UNAVAILABLE', 'Les demandes de devis sont temporairement indisponibles.');
  }

  const { data, error } = await client
    .from('quote_requests')
    .select('id, status, project_name, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new AppError(500, 'QUOTE_LIST_FAILED', 'Impossible de charger les devis.');
  }

  return (data ?? []).map((row) => ({
    reference: row.id,
    status: row.status as QuoteStatus,
    projectName: row.project_name,
    createdAt: row.created_at,
  }));
}

export async function getQuoteForUser(userId: string, reference: string): Promise<QuoteRequestDetail> {
  if (!isSupabaseConfigured()) {
    const quote = demoQuotes.get(reference);
    if (!quote || quote.userId !== userId) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    return toDetail(quote);
  }

  return loadSupabaseQuote(reference, userId);
}

export async function respondToQuote(userId: string, reference: string, accept: boolean) {
  if (!isSupabaseConfigured()) {
    const quote = demoQuotes.get(reference);
    if (!quote || quote.userId !== userId) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    if (quote.status !== 'quote_sent') {
      throw new AppError(400, 'QUOTE_NOT_READY', 'Ce devis ne peut pas encore être accepté ou refusé.');
    }
    quote.status = accept ? 'accepted' : 'rejected';
    return toDetail(quote);
  }

  const quote = await loadSupabaseQuote(reference, userId);
  if (quote.status !== 'quote_sent' && quote.status !== 'new') {
    throw new AppError(400, 'QUOTE_NOT_READY', 'Ce devis ne peut pas encore être accepté ou refusé.');
  }
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'QUOTE_UNAVAILABLE', 'Les demandes de devis sont temporairement indisponibles.');
  }
  await client.from('quote_requests').update({ status: accept ? 'accepted' : 'rejected' }).eq('id', reference).eq('user_id', userId);
  return loadSupabaseQuote(reference, userId);
}

export function deleteDemoQuote(reference: string) {
  return demoQuotes.delete(reference);
}

export function getDemoQuoteRecord(reference: string) {
  return demoQuotes.get(reference) ?? null;
}

export function listDemoQuoteRecords() {
  return [...demoQuotes.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function toDemoQuoteDetail(reference: string) {
  const quote = demoQuotes.get(reference);
  return quote ? toDetail(quote) : null;
}
