export interface ShippingZone {
  code: string;
  nameFr: string;
  nameEn: string;
  feeMillimes: number;
  freeShippingThresholdMillimes: number | null;
  estimatedDays: number;
}

export interface CartLineInput {
  slug: string;
  quantity: number;
  colorSlug?: string | undefined;
  customizations?: Record<string, string> | undefined;
}

export interface QuotedCartLine {
  slug: string;
  productId: string;
  nameFr: string;
  nameEn: string;
  imageSrc: string;
  quantity: number;
  unitPriceMillimes: number;
  lineTotalMillimes: number;
  colorSlug?: string | undefined;
  customizations?: Record<string, string> | undefined;
}

export interface CartQuoteRequest {
  items: CartLineInput[];
  couponCode?: string | undefined;
  governorateCode?: string | undefined;
}

export interface CartQuote {
  items: QuotedCartLine[];
  subtotalMillimes: number;
  discountMillimes: number;
  shippingMillimes: number;
  totalMillimes: number;
  couponCode: string | null;
}

export interface CheckoutCustomer {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | undefined;
  governorateCode: string;
  city?: string | undefined;
  address: string;
  postalCode?: string | undefined;
  note?: string | undefined;
}

export interface PlaceOrderRequest {
  idempotencyKey: string;
  items: CartLineInput[];
  couponCode?: string | undefined;
  customer: CheckoutCustomer;
}

export interface OrderConfirmation {
  reference: string;
  status: string;
  paymentMethod: 'cash_on_delivery';
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  customer: CheckoutCustomer;
  items: QuotedCartLine[];
  subtotalMillimes: number;
  discountMillimes: number;
  shippingMillimes: number;
  totalMillimes: number;
  couponCode: string | null;
}
