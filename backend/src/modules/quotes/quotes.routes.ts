import { Router } from 'express';
import multer from 'multer';
import { MAX_UPLOAD_BYTES } from '../../config/uploads.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.js';
import {
  acceptQuoteController,
  accountQuoteController,
  createQuoteController,
  listAccountQuotesController,
  quoteByReferenceController,
  quoteFileController,
  rejectQuoteController,
} from './quotes.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
});

export const quotesRouter = Router();

quotesRouter.post('/quotes', optionalAuth, upload.array('files', 5), createQuoteController);
quotesRouter.get('/quotes/:reference', quoteByReferenceController);
quotesRouter.get('/quotes/:reference/files/:fileId', quoteFileController);
quotesRouter.get('/account/quotes', requireAuth, listAccountQuotesController);
quotesRouter.get('/account/quotes/:reference', requireAuth, accountQuoteController);
quotesRouter.post('/account/quotes/:reference/accept', requireAuth, acceptQuoteController);
quotesRouter.post('/account/quotes/:reference/reject', requireAuth, rejectQuoteController);
