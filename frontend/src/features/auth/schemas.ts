import { isValidTunisianPhone } from '@printi/shared';
import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const registerFormSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isValidTunisianPhone(value)),
  password: z.string().min(8),
});

export const forgotFormSchema = z.object({
  email: z.string().trim().email(),
});

export const resetFormSchema = z.object({
  password: z.string().min(8),
});
