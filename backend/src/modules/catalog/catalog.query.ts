import { z } from 'zod';
import type { CatalogProductQuery } from '@printi/shared';

const optionalBoolean = z
  .enum(['true', 'false', '1', '0'])
  .optional()
  .transform((value) => (value === undefined ? undefined : value === 'true' || value === '1'));

export const catalogQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(60).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  color: z.string().trim().max(40).optional(),
  inStock: optionalBoolean,
  featured: optionalBoolean,
  isNew: optionalBoolean,
  sort: z.enum(['popular', 'price-asc', 'price-desc', 'new']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

export function parseCatalogQuery(query: unknown): CatalogProductQuery {
  const parsed = catalogQuerySchema.parse(query);
  const result: CatalogProductQuery = {};

  if (parsed.q) result.q = parsed.q;
  if (parsed.category) result.category = parsed.category;
  if (parsed.minPrice !== undefined) result.minPrice = parsed.minPrice;
  if (parsed.maxPrice !== undefined) result.maxPrice = parsed.maxPrice;
  if (parsed.color) result.color = parsed.color;
  if (parsed.inStock !== undefined) result.inStock = parsed.inStock;
  if (parsed.featured !== undefined) result.featured = parsed.featured;
  if (parsed.isNew !== undefined) result.isNew = parsed.isNew;
  if (parsed.sort) result.sort = parsed.sort;
  if (parsed.page !== undefined) result.page = parsed.page;
  if (parsed.limit !== undefined) result.limit = parsed.limit;

  return result;
}
