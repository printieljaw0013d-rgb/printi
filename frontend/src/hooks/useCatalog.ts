import type { CatalogProductQuery, CatalogQuoteRequest } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import {
  fetchCategories,
  fetchColors,
  fetchProduct,
  fetchProducts,
  quoteProduct,
} from '@/services/catalog.service';

export function useCategories() {
  return useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: fetchCategories,
  });
}

export function useColors() {
  return useQuery({
    queryKey: ['catalog', 'colors'],
    queryFn: fetchColors,
  });
}

export function useProducts(query: CatalogProductQuery, enabled = true) {
  return useQuery({
    queryKey: ['catalog', 'products', query],
    queryFn: () => fetchProducts(query),
    enabled,
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['catalog', 'product', slug],
    queryFn: () => fetchProduct(slug ?? ''),
    enabled: Boolean(slug),
  });
}

export function useProductQuote(
  slug: string | undefined,
  payload: CatalogQuoteRequest,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ['catalog', 'quote', slug, payload],
    queryFn: () => quoteProduct(slug ?? '', payload),
    enabled: Boolean(slug) && enabled,
    retry: false,
  });
}
