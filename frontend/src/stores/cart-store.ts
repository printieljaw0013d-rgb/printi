import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLine {
  lineId: string;
  productId: string;
  slug: string;
  name: string;
  imageSrc: string;
  priceMillimes: number;
  quantity: number;
  colorSlug?: string;
  customizations?: Record<string, string>;
}

export function cartLineId(
  item: Pick<CartLine, 'productId' | 'colorSlug' | 'customizations'>,
) {
  const customizations = item.customizations ?? {};
  const serialized = Object.keys(customizations)
    .sort()
    .map((key) => `${key}=${customizations[key]}`)
    .join('&');
  return `${item.productId}::${item.colorSlug ?? customizations.color ?? ''}::${serialized}`;
}

interface CartState {
  items: CartLine[];
  addItem: (item: Omit<CartLine, 'quantity' | 'lineId'>, quantity?: number) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  replaceItems: (items: CartLine[]) => void;
  removeItem: (lineId: string) => void;
  clear: () => void;
  count: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item, quantity = 1) => {
        const lineId = cartLineId(item);
        set((state) => {
          const existing = state.items.find((line) => line.lineId === lineId);
          if (existing) {
            return {
              items: state.items.map((line) =>
                line.lineId === lineId ? { ...line, quantity: line.quantity + quantity } : line,
              ),
            };
          }
          return { items: [...state.items, { ...item, lineId, quantity }] };
        });
      },
      setQuantity: (lineId, quantity) => {
        set((state) => ({
          items: state.items
            .map((line) => (line.lineId === lineId ? { ...line, quantity } : line))
            .filter((line) => line.quantity > 0),
        }));
      },
      replaceItems: (items) => set({ items }),
      removeItem: (lineId) => {
        set((state) => ({
          items: state.items.filter((line) => line.lineId !== lineId && line.productId !== lineId),
        }));
      },
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((total, line) => total + line.quantity, 0),
    }),
    {
      name: 'printi.cart',
      version: 1,
      migrate: (persisted) => {
        const state = persisted as { items?: Array<Partial<CartLine> & Omit<CartLine, 'lineId'>> };
        return {
          items: (state.items ?? []).map((item) => ({
            ...item,
            lineId: item.lineId ?? cartLineId(item),
            quantity: item.quantity ?? 1,
          })),
        };
      },
    },
  ),
);
