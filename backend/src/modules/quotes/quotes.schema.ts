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
  city: z.string().trim().min(1).max(80),
  address: z.string().trim().min(5).max(200),
  projectName: z.string().trim().min(2).max(80).optional().default('Sur mesure'),
  description: z.string().trim().min(3).max(2000),
  dimensions: z.string().trim().max(80).optional(),
  materialSlug: z.string().trim().max(40).optional(),
  colorSlug: z.string().trim().max(40).optional(),
  quantity: z.coerce.number().int().min(1).max(999).optional().default(1),
  budgetMillimes: z.coerce.number().int().min(0).optional(),
  desiredDate: z.string().trim().max(20).optional(),
});
