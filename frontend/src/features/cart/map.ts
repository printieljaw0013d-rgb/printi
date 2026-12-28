import type { CartLineInput } from '@printi/shared';
import { cartLineId, type CartLine } from '@/stores/cart-store';

export function toCartInput(items: CartLine[]): CartLineInput[] {
  return items.map((item) => ({
    slug: item.slug,
    quantity: item.quantity,
    colorSlug: item.colorSlug,
    customizations: item.customizations,
  }));
}

export function fromQuotedOrInput(
  items: Array<CartLineInput & { name?: string; imageSrc?: string; unitPriceMillimes?: number; productId?: string }>,
): CartLine[] {
  return items.map((item) => {
    const line = {
      productId: item.productId ?? item.slug,
      slug: item.slug,
      name: item.name ?? item.slug,
      imageSrc: item.imageSrc ?? '',
      priceMillimes: item.unitPriceMillimes ?? 0,
      colorSlug: item.colorSlug,
      customizations: item.customizations,
    };
    return {
      ...line,
      lineId: cartLineId(line),
      quantity: item.quantity,
    };
  });
}

export function localeName(item: { nameFr: string; nameEn: string }, locale: string) {
  return locale === 'en' ? item.nameEn : item.nameFr;
}
