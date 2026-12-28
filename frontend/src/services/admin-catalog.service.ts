import type {
  AdminCategory,
  AdminCategoryInput,
  AdminProduct,
  AdminProductInput,
  AdminProductList,
  AdminStockRow,
} from '@printi/shared';
import { api } from '@/services/api';

export async function fetchAdminCategories() {
  const response = await api.get<{ data: AdminCategory[] }>('/api/v1/admin/categories');
  return response.data.data;
}

export async function createAdminCategory(payload: AdminCategoryInput) {
  const response = await api.post<{ data: AdminCategory }>('/api/v1/admin/categories', payload);
  return response.data.data;
}

export async function updateAdminCategory(id: string, payload: AdminCategoryInput) {
  const response = await api.patch<{ data: AdminCategory }>(`/api/v1/admin/categories/${id}`, payload);
  return response.data.data;
}

export async function archiveAdminCategory(id: string) {
  await api.delete(`/api/v1/admin/categories/${id}`);
}

export async function uploadAdminCategoryImage(id: string, file: File) {
  const body = new FormData();
  body.append('file', file);
  const response = await api.post<{ data: AdminCategory }>(`/api/v1/admin/categories/${id}/image`, body);
  return response.data.data;
}

export async function fetchAdminProducts(params: { q?: string; page?: number; limit?: number }) {
  const response = await api.get<{ data: AdminProductList }>('/api/v1/admin/products', { params });
  return response.data.data;
}

export async function fetchAdminProduct(id: string) {
  const response = await api.get<{ data: AdminProduct }>(`/api/v1/admin/products/${id}`);
  return response.data.data;
}

export async function createAdminProduct(payload: AdminProductInput) {
  const response = await api.post<{ data: AdminProduct }>('/api/v1/admin/products', payload);
  return response.data.data;
}

export async function updateAdminProduct(id: string, payload: AdminProductInput) {
  const response = await api.patch<{ data: AdminProduct }>(`/api/v1/admin/products/${id}`, payload);
  return response.data.data;
}

export async function archiveAdminProduct(id: string) {
  await api.delete(`/api/v1/admin/products/${id}`);
}

export async function uploadAdminProductImage(id: string, file: File) {
  const body = new FormData();
  body.append('file', file);
  const response = await api.post<{ data: AdminProduct }>(`/api/v1/admin/products/${id}/images`, body);
  return response.data.data;
}

export async function deleteAdminProductImage(productId: string, imageId: string) {
  const response = await api.delete<{ data: AdminProduct }>(`/api/v1/admin/products/${productId}/images/${imageId}`);
  return response.data.data;
}

export async function fetchAdminStocks() {
  const response = await api.get<{ data: AdminStockRow[] }>('/api/v1/admin/stocks');
  return response.data.data;
}

export async function updateAdminStock(id: string, stockQuantity: number) {
  const response = await api.patch<{ data: AdminProduct }>(`/api/v1/admin/stocks/${id}`, { stockQuantity });
  return response.data.data;
}
