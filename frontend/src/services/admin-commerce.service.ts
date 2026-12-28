import type {
  AdminCoupon,
  AdminCouponInput,
  AdminCustomerDetail,
  AdminCustomerListItem,
  AdminOrderDetail,
  AdminOrderList,
  ShippingZone,
} from '@printi/shared';
import { api } from '@/services/api';

export async function fetchAdminOrders(params: {
  q?: string;
  status?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
}) {
  const response = await api.get<{ data: AdminOrderList }>('/api/v1/admin/orders', { params });
  return response.data.data;
}

export async function fetchAdminOrder(reference: string) {
  const response = await api.get<{ data: AdminOrderDetail }>(`/api/v1/admin/orders/${reference}`);
  return response.data.data;
}

export async function deleteAdminOrder(reference: string) {
  await api.delete(`/api/v1/admin/orders/${reference}`);
}

export async function updateAdminOrderStatus(reference: string, status: string, note?: string) {
  const response = await api.patch<{ data: AdminOrderDetail }>(`/api/v1/admin/orders/${reference}/status`, {
    status,
    note,
  });
  return response.data.data;
}

export async function updateAdminOrderPayment(reference: string, paymentStatus: string) {
  const response = await api.patch<{ data: AdminOrderDetail }>(`/api/v1/admin/orders/${reference}/payment`, {
    paymentStatus,
  });
  return response.data.data;
}

export async function updateAdminOrderNotes(reference: string, internalNotes: string) {
  const response = await api.patch<{ data: AdminOrderDetail }>(`/api/v1/admin/orders/${reference}/notes`, {
    internalNotes,
  });
  return response.data.data;
}

export async function downloadAdminOrderPdf(reference: string, kind: 'order' | 'delivery') {
  const response = await api.get<Blob>(`/api/v1/admin/orders/${reference}/pdf`, {
    params: { kind },
    responseType: 'blob',
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reference}-${kind}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function fetchAdminCustomers(q?: string) {
  const response = await api.get<{ data: AdminCustomerListItem[] }>('/api/v1/admin/customers', { params: { q } });
  return response.data.data;
}

export async function fetchAdminCustomer(id: string) {
  const response = await api.get<{ data: AdminCustomerDetail }>(`/api/v1/admin/customers/${encodeURIComponent(id)}`);
  return response.data.data;
}

export async function downloadAdminCustomersCsv() {
  const response = await api.get<Blob>('/api/v1/admin/customers/export', { responseType: 'blob' });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'clients.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export async function fetchAdminPromotions() {
  const response = await api.get<{ data: AdminCoupon[] }>('/api/v1/admin/promotions');
  return response.data.data;
}

export async function createAdminPromotion(payload: AdminCouponInput) {
  const response = await api.post<{ data: AdminCoupon }>('/api/v1/admin/promotions', payload);
  return response.data.data;
}

export async function updateAdminPromotion(id: string, payload: AdminCouponInput) {
  const response = await api.patch<{ data: AdminCoupon }>(`/api/v1/admin/promotions/${id}`, payload);
  return response.data.data;
}

export async function deleteAdminPromotion(id: string) {
  await api.delete(`/api/v1/admin/promotions/${id}`);
}

export async function fetchAdminShipping() {
  const response = await api.get<{ data: ShippingZone[] }>('/api/v1/admin/shipping');
  return response.data.data;
}

export async function updateAdminShipping(
  code: string,
  payload: { feeMillimes: number; freeShippingThresholdMillimes: number | null; estimatedDays: number },
) {
  const response = await api.patch<{ data: ShippingZone }>(`/api/v1/admin/shipping/${code}`, payload);
  return response.data.data;
}
