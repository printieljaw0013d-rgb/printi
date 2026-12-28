import { NFC_JOB_STATUSES } from '@printi/shared';
import { z } from 'zod';

export const adminQuoteUpdateSchema = z.object({
  status: z.enum(['new', 'in_review', 'quote_sent', 'accepted', 'rejected', 'converted']).optional(),
  priceMillimes: z.coerce.number().int().min(0).optional(),
  delayDays: z.coerce.number().int().min(0).max(90).optional(),
  adminComment: z.string().trim().max(1000).optional(),
});

export const adminNfcJobSchema = z.object({
  status: z.enum(NFC_JOB_STATUSES),
  linkToProgram: z.string().trim().url().nullable().optional(),
});

export const adminNfcLinkSchema = z.object({
  destinationUrl: z.string().trim().regex(/^https:\/\//, 'Le lien doit commencer par https://'),
  isActive: z.boolean().optional(),
});

export const adminReviewStatusSchema = z.object({
  status: z.enum(['pending', 'published', 'rejected']),
});

export const adminBannerSchema = z.object({
  id: z.string().optional(),
  titleFr: z.string().trim().min(2).max(120),
  titleEn: z.string().trim().min(2).max(120),
  subtitleFr: z.string().trim().max(240).nullable().optional(),
  subtitleEn: z.string().trim().max(240).nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export const adminFaqSchema = z.object({
  id: z.string().optional(),
  questionFr: z.string().trim().min(4).max(200),
  questionEn: z.string().trim().min(4).max(200),
  answerFr: z.string().trim().min(4).max(800),
  answerEn: z.string().trim().min(4).max(800),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isPublished: z.boolean().optional(),
});

export const adminSettingsSchema = z.object({
  shopName: z.string().trim().min(2).max(80),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().max(20),
  whatsapp: z.string().trim().max(20),
  customPrintPriceMillimes: z.coerce.number().int().min(0),
});

export const adminUserRolesSchema = z.object({
  roles: z.array(z.enum(['super_admin', 'admin', 'employee', 'customer'])).min(1),
});
