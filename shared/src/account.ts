import type { AuthUser } from './auth.js';
import type { OrderConfirmation } from './commerce.js';

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phone?: string | undefined;
  locale?: 'fr' | 'en' | 'ar' | undefined;
}

export interface CustomerAddress {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  governorateCode: string;
  city: string;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
}

export interface AddressRequest {
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  governorateCode: string;
  city: string;
  addressLine: string;
  postalCode?: string | undefined;
  isDefault?: boolean | undefined;
}

export interface OrderStatusEvent {
  status: string;
  createdAt: string;
  note: string | null;
}

export interface CustomerOrderSummary {
  reference: string;
  status: string;
  totalMillimes: number;
  createdAt: string;
  itemCount: number;
}

export interface CustomerOrderDetail extends OrderConfirmation {
  createdAt: string;
  history: OrderStatusEvent[];
}

export interface CustomerReview {
  id: string;
  productId: string;
  productSlug: string;
  productNameFr: string;
  productNameEn: string;
  orderReference: string;
  rating: number;
  comment: string | null;
  status: 'pending' | 'published' | 'rejected';
  createdAt: string;
}

export interface ReviewRequest {
  orderReference: string;
  productSlug: string;
  rating: number;
  comment?: string | undefined;
}

export type AccountProfile = AuthUser;
