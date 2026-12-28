import type { CatalogProductDetail, CatalogQuote, CatalogQuoteRequest } from '@printi/shared';
import { isValidTunisianPhone } from '@printi/shared';
import { z } from 'zod';
import { AppError } from '../../middlewares/error-handler.js';

export const quoteRequestSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(99),
  colorSlug: z.string().trim().max(40).optional(),
  customizations: z.record(z.string(), z.string().max(500)).optional(),
});

function fileMatches(filename: string, accepted: string[] | null) {
  if (!accepted?.length) {
    return true;
  }

  const extension = filename.split('?')[0]?.split('.').pop()?.toLowerCase();
  const allowed = accepted.flatMap((type) => {
    if (type === 'image/png') return ['png'];
    if (type === 'image/jpeg') return ['jpg', 'jpeg'];
    if (type === 'image/svg+xml') return ['svg'];
    return [type.replace(/^\./, '').toLowerCase()];
  });

  return Boolean(extension && allowed.includes(extension));
}

function sellingPrice(detail: CatalogProductDetail, colorSlug?: string) {
  const variant = detail.variants.find((item) => item.colorSlug === colorSlug);
  if (variant?.priceMillimes != null) {
    return variant.priceMillimes;
  }
  return detail.promoPriceMillimes ?? detail.priceMillimes;
}

export function quoteProduct(detail: CatalogProductDetail, input: CatalogQuoteRequest): CatalogQuote {
  const customizations = input.customizations ?? {};
  const colorSlug = input.colorSlug ?? customizations.color;
  let unit = sellingPrice(detail, colorSlug);

  for (const field of detail.customizationFields) {
    const rawValue = (field.key === 'color' ? colorSlug : customizations[field.key])?.trim() ?? '';
    const value = rawValue || field.defaultValue?.trim() || '';

    if (field.required && !value) {
      throw new AppError(400, 'CUSTOMIZATION_REQUIRED', `Le champ ${field.labelFr} est obligatoire.`);
    }

    if (field.maxLength && value.length > field.maxLength) {
      throw new AppError(400, 'CUSTOMIZATION_TOO_LONG', `Le champ ${field.labelFr} est trop long.`);
    }

    if (field.type === 'url' && value && !/^https?:\/\/.+/i.test(value)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', 'Le lien à programmer doit commencer par http:// ou https://.');
    }

    if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', `L'e-mail ${field.labelFr} est invalide.`);
    }

    if (field.type === 'phone' && value && !isValidTunisianPhone(value)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', 'Le téléphone doit contenir 8 chiffres tunisiens.');
    }

    if (field.type === 'number' && value && !/^-?\d+(\.\d+)?$/.test(value)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', `Le champ ${field.labelFr} doit être un nombre.`);
    }

    if (field.type === 'file' && value && !fileMatches(value, field.acceptedFileTypes)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', `Le fichier ${field.labelFr} n'est pas accepté.`);
    }

    if (field.type === 'multiselect' && value) {
      const selected = value.split(',').map((item) => item.trim()).filter(Boolean);
      if (selected.some((item) => !field.options.some((option) => option.value === item))) {
        throw new AppError(400, 'CUSTOMIZATION_INVALID', `Valeur invalide pour ${field.labelFr}.`);
      }
    } else if (field.options.length && value && !field.options.some((option) => option.value === value)) {
      throw new AppError(400, 'CUSTOMIZATION_INVALID', `Valeur invalide pour ${field.labelFr}.`);
    }

    if (value) {
      unit += field.priceDeltaMillimes;
      const option = field.options.find((item) => item.value === value);
      unit += option?.priceDeltaMillimes ?? 0;
    }
  }

  const variant = detail.variants.find((item) => item.colorSlug === colorSlug);
  const stock = variant?.stockQuantity ?? detail.stockQuantity;
  if (input.quantity > stock) {
    throw new AppError(400, 'INSUFFICIENT_STOCK', 'Stock insuffisant pour cette quantité.');
  }

  return {
    unitPriceMillimes: unit,
    totalMillimes: unit * input.quantity,
    quantity: input.quantity,
    inStock: stock > 0,
  };
}
