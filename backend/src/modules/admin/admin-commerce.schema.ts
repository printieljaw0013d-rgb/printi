import { ORDER_STATUSES } from '@printi/shared';
import { z } from 'zod';

export const adminOrderListQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(['unpaid', 'paid', 'refunded']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(400).optional(),
});

export const adminOrderNotesSchema = z.object({
  internalNotes: z.string().trim().max(1000),
});

export const adminCustomerQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(3).max(40),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.coerce.number().int().positive(),
  minAmountMillimes: z.coerce.number().int().min(0),
  isActive: z.boolean().optional(),
});

export const adminShippingSchema = z.object({
  feeMillimes: z.coerce.number().int().min(0),
  freeShippingThresholdMillimes: z.coerce.number().int().min(0).nullable(),
  estimatedDays: z.coerce.number().int().min(0).max(30),
});
