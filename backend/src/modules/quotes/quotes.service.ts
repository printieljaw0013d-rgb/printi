import { randomUUID } from 'node:crypto';
import type { CreateQuoteRequest, QuoteRequestDetail, QuoteRequestSummary, QuoteStatus } from '@printi/shared';
import { normalizeTunisianPhone } from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { getShippingZones } from '../commerce/commerce.service.js';
import { storeQuoteFile, validateQuoteFiles, type IncomingQuoteFile } from './quote-files.js';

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

  const reference = isSupabaseConfigured()
    ? `DV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`
    : `DV-2026-${String(demoQuoteSeq).padStart(4, '0')}`;
  if (!isSupabaseConfigured()) {
    demoQuoteSeq += 1;
  }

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
    projectName: input.projectName,
    description: input.description,
    dimensions: input.dimensions || null,
    materialSlug: input.materialSlug || null,
    colorSlug: input.colorSlug || null,
    quantity: input.quantity,
    budgetMillimes: input.budgetMillimes ?? null,
    desiredDate: input.desiredDate || null,
    files: storedFiles.map((file) => ({
      id: file.id,
      originalName: file.originalName,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
    })),
    storedFiles,
    offer: null,
    createdAt: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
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
      project_name: input.projectName,
      description: input.description,
      dimensions: input.dimensions || null,
      material_slug: input.materialSlug || null,
      color_slug: input.colorSlug || null,
      quantity: input.quantity,
      budget_millimes: input.budgetMillimes ?? null,
      desired_date: input.desiredDate || null,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new AppError(500, 'QUOTE_CREATE_FAILED', 'Impossible d’enregistrer la demande de devis.');
  }

  if (storedFiles.length) {
    await client.from('quote_files').insert(
      storedFiles.map((file) => ({
        quote_request_id: data.id,
        storage_path: file.storagePath,
        original_name: file.originalName,
        mime_type: file.mimeType,
        size_bytes: file.sizeBytes,
      })),
    );
  }

  await client.from('notifications').insert({
    audience: 'staff',
    title_fr: `Nouvelle demande de devis ${reference}`,
    title_en: `New quote request ${reference}`,
    body_fr: input.projectName,
    body_en: input.projectName,
  });

  return toDetail(detail);
}

export async function getQuoteByReference(reference: string): Promise<QuoteRequestDetail> {
  if (!isSupabaseConfigured()) {
    const quote = demoQuotes.get(reference);
    if (!quote) {
      throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
    }
    return toDetail(quote);
  }

  throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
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

  throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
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

  throw new AppError(404, 'QUOTE_NOT_FOUND', 'Demande de devis introuvable.');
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
