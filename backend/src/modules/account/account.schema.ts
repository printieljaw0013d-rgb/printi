import { z } from 'zod';
import { isValidTunisianPhone } from '@printi/shared';

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isValidTunisianPhone(value), {
      message: 'Le téléphone doit contenir 8 chiffres tunisiens.',
    })
    .optional(),
  locale: z.enum(['fr', 'en', 'ar']).optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z.string().trim().refine((value) => isValidTunisianPhone(value), {
    message: 'Le téléphone doit contenir 8 chiffres tunisiens.',
  }),
  governorateCode: z.string().trim().min(1).max(40),
  city: z.string().trim().min(1).max(80),
  addressLine: z.string().trim().min(5).max(200),
  postalCode: z.string().trim().max(12).optional(),
  isDefault: z.boolean().optional(),
});

export const favoriteSchema = z.object({
  productId: z.string().trim().min(1).max(80),
});

export const favoriteMergeSchema = z.object({
  productIds: z.array(z.string().trim().min(1).max(80)).max(100),
});

export const reviewSchema = z.object({
  orderReference: z.string().trim().min(3).max(40),
  productSlug: z.string().trim().min(1).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});
