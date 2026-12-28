import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';
import type { AuthenticatedRequest } from '../../middlewares/auth.js';
import { createQuoteSchema } from './quotes.schema.js';
import { decodeUploadFilename, safeContentDisposition, type IncomingQuoteFile } from './quote-files.js';
import { getAdminQuoteFile } from '../admin/admin-services.service.js';
import {
  createQuoteRequest,
  getQuoteByReference,
  getQuoteForUser,
  listQuotesForUser,
  respondToQuote,
} from './quotes.service.js';

function parseQuoteBody(body: unknown) {
  try {
    return createQuoteSchema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new AppError(400, 'INVALID_QUOTE', 'Demande de devis invalide.', error.flatten());
    }
    throw error;
  }
}

export async function createQuoteController(req: AuthenticatedRequest, res: Response) {
  const input = parseQuoteBody(req.body);
  const files = ((req.files as IncomingQuoteFile[] | undefined) ?? []).map((file) => ({
    ...file,
    originalname: decodeUploadFilename(file.originalname),
  }));
  res.status(201).json({ data: await createQuoteRequest(input, files, req.authUser?.id) });
}

export async function quoteByReferenceController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getQuoteByReference(String(req.params.reference ?? '')) });
}

export async function quoteFileController(req: AuthenticatedRequest, res: Response) {
  const file = await getAdminQuoteFile(String(req.params.reference ?? ''), String(req.params.fileId ?? ''));
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader('Content-Disposition', safeContentDisposition(file.name));
  res.status(200).send(file.buffer);
}

export async function listAccountQuotesController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await listQuotesForUser(req.authUser!.id) });
}

export async function accountQuoteController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await getQuoteForUser(req.authUser!.id, String(req.params.reference ?? '')) });
}

export async function acceptQuoteController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await respondToQuote(req.authUser!.id, String(req.params.reference ?? ''), true) });
}

export async function rejectQuoteController(req: AuthenticatedRequest, res: Response) {
  res.status(200).json({ data: await respondToQuote(req.authUser!.id, String(req.params.reference ?? ''), false) });
}
