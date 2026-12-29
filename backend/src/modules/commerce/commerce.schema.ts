import { z } from 'zod';
import { isValidTunisianPhone } from '@printi/shared';

const cartItemSchema = z.object({
  slug: z.string().trim().min(1).max(80),
  quantity: z.coerce.number().int().min(1).max(99),
  colorSlug: z.string().trim().max(40).optional(),
  customizations: z.record(z.string(), z.string().max(800)).optional(),
});

export const cartQuoteSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  couponCode: z.string().trim().max(40).optional(),
  governorateCode: z.string().trim().max(40).optional(),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemSchema).max(50),
});

export const placeOrderSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(80),
  items: z.array(cartItemSchema).min(1).max(50),
  couponCode: z.string().trim().max(40).optional(),
  customer: z.object({
    firstName: z.string().trim().min(1).max(60),
    lastName: z.string().trim().min(1).max(60),
    phone: z.string().trim().refine((value) => isValidTunisianPhone(value), {
      message: 'Le téléphone doit contenir 8 chiffres tunisiens.',
    }),
    email: z.string().trim().email().max(120).optional().or(z.literal('')),
    governorateCode: z.string().trim().min(1).max(40),
    city: z.string().trim().min(1).max(80).optional(),
    address: z.string().trim().min(5).max(200),
    postalCode: z.string().trim().max(12).optional(),
    note: z.string().trim().max(400).optional(),
  }),
});
