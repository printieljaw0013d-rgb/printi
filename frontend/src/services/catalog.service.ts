import type {
  CatalogCategory,
  CatalogColor,
  CatalogProductDetail,
  CatalogProductList,
  CatalogProductQuery,
  CatalogQuote,
  CatalogQuoteRequest,
} from '@printi/shared';
import { api } from '@/services/api';

export async function fetchCategories() {
  const response = await api.get<{ data: CatalogCategory[] }>('/api/v1/categories');
  return response.data.data;
}

export async function fetchColors() {
  const response = await api.get<{ data: CatalogColor[] }>('/api/v1/colors');
  return response.data.data;
}

export async function fetchProducts(query: CatalogProductQuery) {
  const response = await api.get<{ data: CatalogProductList }>('/api/v1/products', {
    params: query,
  });
  return response.data.data;
}

export async function fetchProduct(slug: string) {
  const response = await api.get<{ data: CatalogProductDetail }>(`/api/v1/products/${slug}`);
  return response.data.data;
}

export async function quoteProduct(slug: string, payload: CatalogQuoteRequest) {
  const response = await api.post<{ data: CatalogQuote }>(`/api/v1/products/${slug}/quote`, payload);
  return response.data.data;
}

export async function uploadCustomizationFile(file: File) {
  const body = new FormData();
  body.append('file', file);
  const response = await api.post<{ data: { name: string; url: string } }>('/api/v1/customization-files', body);
  return response.data.data;
}
