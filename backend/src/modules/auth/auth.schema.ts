import { z } from 'zod';
import { isValidTunisianPhone } from '@printi/shared';

const passwordSchema = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .max(72);

export const registerSchema = z.object({
  email: z.string().trim().email().max(120),
  password: passwordSchema,
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isValidTunisianPhone(value), {
      message: 'Le téléphone doit contenir 8 chiffres tunisiens.',
    }),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(72),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(120),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: passwordSchema,
});
