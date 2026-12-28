import { z } from 'zod';

const fieldType = z.enum(['text', 'textarea', 'number', 'color', 'select', 'multiselect', 'url', 'phone', 'email', 'file']);

export const adminCategorySchema = z.object({
  slug: z.string().trim().max(60).optional().default(''),
  nameFr: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().min(1).max(80),
  descriptionFr: z.string().trim().max(400).optional(),
  descriptionEn: z.string().trim().max(400).optional(),
  sortOrder: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
});

export const adminProductSchema = z.object({
  slug: z.string().trim().max(80).optional().default(''),
  sku: z.string().trim().min(1).max(40),
  nameFr: z.string().trim().min(1).max(120),
  nameEn: z.string().trim().min(1).max(120),
  shortDescriptionFr: z.string().trim().min(1).max(240),
  shortDescriptionEn: z.string().trim().min(1).max(240),
  descriptionFr: z.string().trim().min(1).max(4000),
  descriptionEn: z.string().trim().min(1).max(4000),
  priceMillimes: z.number().int().min(0),
  promoPriceMillimes: z.number().int().min(0).nullable().optional(),
  categorySlug: z.string().trim().min(1).max(60),
  stockQuantity: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).optional(),
  isCustomizable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        sku: z.string().trim().min(1).max(50),
        colorSlug: z.string().trim().min(1).nullable(),
        priceMillimes: z.number().int().min(0).nullable(),
        stockQuantity: z.number().int().min(0),
        isActive: z.boolean().optional(),
      }),
    )
    .optional(),
  customizationFields: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(40),
        type: fieldType,
        labelFr: z.string().trim().min(1).max(80),
        labelEn: z.string().trim().min(1).max(80),
        required: z.boolean(),
        maxLength: z.number().int().positive().nullable(),
        priceDeltaMillimes: z.number().int(),
        defaultValue: z.string().nullable(),
        acceptedFileTypes: z.array(z.string()).nullable(),
        options: z.array(
          z.object({
            value: z.string().trim().min(1),
            labelFr: z.string().trim().min(1),
            labelEn: z.string().trim().min(1),
            priceDeltaMillimes: z.number().int(),
          }),
        ),
      }),
    )
    .optional(),
});

export const adminStockSchema = z.object({
  stockQuantity: z.number().int().min(0),
});

export const adminListQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
