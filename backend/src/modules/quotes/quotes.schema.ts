import { z } from 'zod';
import { isValidTunisianPhone } from '@printi/shared';

export const createQuoteSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z.string().trim().refine((value) => isValidTunisianPhone(value), {
    message: 'Le téléphone doit contenir 8 chiffres tunisiens.',
  }),
  email: z.string().trim().email().max(120),
  governorateCode: z.string().trim().min(1).max(40),
  projectName: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(2000),
  dimensions: z.string().trim().max(80).optional(),
  materialSlug: z.string().trim().max(40).optional(),
  colorSlug: z.string().trim().max(40).optional(),
  quantity: z.coerce.number().int().min(1).max(999),
  budgetMillimes: z.coerce.number().int().min(0).optional(),
  desiredDate: z.string().trim().max(20).optional(),
});
