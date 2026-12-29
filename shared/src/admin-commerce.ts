export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'in_production',
  'ready_to_ship',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface AdminOrderFile {
  name: string;
  url: string;
}

export interface AdminOrderHistoryItem {
  status: string;
  createdAt: string;
  note: string | null;
}

export interface AdminOrderListItem {
  reference: string;
  customerName: string;
  email: string;
  phone: string;
  governorateCode: string;
  totalMillimes: number;
  status: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface AdminOrderList {
  items: AdminOrderListItem[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  statusCounts: Record<string, number>;
}

export interface AdminOrderItem {
  slug: string;
  nameFr: string;
  nameEn: string;
  imageSrc: string;
  quantity: number;
  unitPriceMillimes: number;
  lineTotalMillimes: number;
  colorSlug?: string | undefined;
  customizations?: Record<string, string> | undefined;
}

export interface AdminOrderDetail {
  reference: string;
  status: string;
  paymentMethod: 'cash_on_delivery';
  paymentStatus: PaymentStatus;
  refundedMillimes: number;
  customer: {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string | undefined;
    governorateCode: string;
    city?: string | undefined;
    address: string;
    postalCode?: string | undefined;
    note?: string | undefined;
  };
  items: AdminOrderItem[];
  files: AdminOrderFile[];
  history: AdminOrderHistoryItem[];
  internalNotes: string | null;
  subtotalMillimes: number;
  discountMillimes: number;
  shippingMillimes: number;
  totalMillimes: number;
  couponCode: string | null;
  createdAt: string;
  stockRestored: boolean;
}

export interface AdminCustomerListItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  orderCount: number;
  spentMillimes: number;
  lastOrderAt: string | null;
}

export interface AdminCustomerDetail extends AdminCustomerListItem {
  addresses: Array<{
    governorateCode: string;
    city?: string | undefined;
    address: string;
  }>;
  orders: AdminOrderListItem[];
}

export interface AdminCoupon {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minAmountMillimes: number;
  isActive: boolean;
}

export interface AdminCouponInput {
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minAmountMillimes: number;
  isActive?: boolean | undefined;
}

export interface AdminShippingZoneInput {
  feeMillimes: number;
  freeShippingThresholdMillimes: number | null;
  estimatedDays: number;
  isActive?: boolean | undefined;
}

export interface CustomizationFileResult {
  name: string;
  url: string;
}
