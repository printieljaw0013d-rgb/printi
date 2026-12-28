import type {
  CartLineInput,
  CartQuote,
  CartQuoteRequest,
  OrderConfirmation,
  PlaceOrderRequest,
  ShippingZone,
} from '@printi/shared';
import { api } from '@/services/api';

export async function fetchShippingZones() {
  const response = await api.get<{ data: ShippingZone[] }>('/api/v1/shipping-zones');
  return response.data.data;
}

export async function quoteCart(payload: CartQuoteRequest) {
  const response = await api.post<{ data: CartQuote }>('/api/v1/cart/quote', payload);
  return response.data.data;
}

export async function fetchUserCart() {
  const response = await api.get<{ data: CartLineInput[] }>('/api/v1/cart');
  return response.data.data;
}

export async function mergeUserCart(items: CartLineInput[]) {
  const response = await api.post<{ data: CartLineInput[] }>('/api/v1/cart/merge', { items });
  return response.data.data;
}

export async function saveUserCart(items: CartLineInput[]) {
  const response = await api.put<{ data: CartLineInput[] }>('/api/v1/cart', { items });
  return response.data.data;
}

export async function placeOrder(payload: PlaceOrderRequest) {
  const response = await api.post<{ data: OrderConfirmation }>('/api/v1/orders', payload);
  return response.data.data;
}

export async function fetchOrder(reference: string) {
  const response = await api.get<{ data: OrderConfirmation }>(`/api/v1/orders/${reference}`);
  return response.data.data;
}
