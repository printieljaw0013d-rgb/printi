export type QuoteStatus = 'new' | 'in_review' | 'quote_sent' | 'accepted' | 'rejected' | 'converted';

export interface QuoteFileMeta {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface QuoteOffer {
  priceMillimes: number | null;
  delayDays: number | null;
  adminComment: string | null;
}

export interface QuoteRequestSummary {
  reference: string;
  status: QuoteStatus;
  projectName: string;
  createdAt: string;
}

export interface QuoteRequestDetail {
  reference: string;
  status: QuoteStatus;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  governorateCode: string;
  city: string | null;
  address: string | null;
  projectName: string;
  description: string;
  dimensions: string | null;
  materialSlug: string | null;
  colorSlug: string | null;
  quantity: number;
  budgetMillimes: number | null;
  desiredDate: string | null;
  files: QuoteFileMeta[];
  offer: QuoteOffer | null;
  createdAt: string;
}

export interface CreateQuoteRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  governorateCode: string;
  city?: string | undefined;
  address?: string | undefined;
  projectName?: string | undefined;
  description: string;
  dimensions?: string | undefined;
  materialSlug?: string | undefined;
  colorSlug?: string | undefined;
  quantity?: number | undefined;
  budgetMillimes?: number | undefined;
  desiredDate?: string | undefined;
}
