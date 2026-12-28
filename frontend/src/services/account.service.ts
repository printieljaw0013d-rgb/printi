import type {
  AddressRequest,
  AuthUser,
  CustomerAddress,
  CustomerOrderDetail,
  CustomerOrderSummary,
  CustomerReview,
  ReviewRequest,
  UpdateProfileRequest,
} from '@printi/shared';
import { api } from '@/services/api';

export async function updateProfile(payload: UpdateProfileRequest) {
  const response = await api.patch<{ data: AuthUser }>('/api/v1/account/profile', payload);
  return response.data.data;
}

export async function fetchAddresses() {
  const response = await api.get<{ data: CustomerAddress[] }>('/api/v1/account/addresses');
  return response.data.data;
}

export async function createAddress(payload: AddressRequest) {
  const response = await api.post<{ data: CustomerAddress }>('/api/v1/account/addresses', payload);
  return response.data.data;
}

export async function deleteAddress(id: string) {
  await api.delete(`/api/v1/account/addresses/${id}`);
}

export async function fetchAccountOrders() {
  const response = await api.get<{ data: CustomerOrderSummary[] }>('/api/v1/account/orders');
  return response.data.data;
}

export async function fetchAccountOrder(reference: string) {
  const response = await api.get<{ data: CustomerOrderDetail }>(`/api/v1/account/orders/${reference}`);
  return response.data.data;
}

export async function fetchAccountFavorites() {
  const response = await api.get<{ data: string[] }>('/api/v1/account/favorites');
  return response.data.data;
}

export async function mergeAccountFavorites(productIds: string[]) {
  const response = await api.post<{ data: string[] }>('/api/v1/account/favorites/merge', { productIds });
  return response.data.data;
}

export async function addAccountFavorite(productId: string) {
  const response = await api.post<{ data: string[] }>('/api/v1/account/favorites', { productId });
  return response.data.data;
}

export async function removeAccountFavorite(productId: string) {
  const response = await api.delete<{ data: string[] }>(`/api/v1/account/favorites/${productId}`);
  return response.data.data;
}

export async function fetchAccountReviews() {
  const response = await api.get<{ data: CustomerReview[] }>('/api/v1/account/reviews');
  return response.data.data;
}

export async function createAccountReview(payload: ReviewRequest) {
  const response = await api.post<{ data: CustomerReview }>('/api/v1/account/reviews', payload);
  return response.data.data;
}
