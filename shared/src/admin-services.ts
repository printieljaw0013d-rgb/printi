import type { QuoteRequestDetail, QuoteStatus } from './quotes.js';
import type { CustomerReview } from './account.js';

export const NFC_JOB_STATUSES = ['to_program', 'programmed', 'tested', 'ready'] as const;
export type NfcJobStatus = (typeof NFC_JOB_STATUSES)[number];

export interface AdminQuoteListItem {
  reference: string;
  customerName: string;
  projectName: string;
  description: string;
  status: QuoteStatus;
  createdAt: string;
}

export interface AdminQuoteUpdate {
  status?: QuoteStatus | undefined;
  priceMillimes?: number | undefined;
  delayDays?: number | undefined;
  adminComment?: string | undefined;
}

export interface AdminNfcJob {
  id: string;
  orderReference: string;
  customerName: string;
  supportType: 'card' | 'keychain' | 'plaque' | 'other';
  linkToProgram: string | null;
  logoPath: string | null;
  customText: string | null;
  status: NfcJobStatus;
}

export interface AdminNfcLink {
  id: string;
  code: string;
  destinationUrl: string;
  isActive: boolean;
  scanCount: number;
  publicUrl: string;
  qrSvg: string;
}

export interface AdminNfcLinkInput {
  destinationUrl: string;
  isActive?: boolean | undefined;
}

export interface AdminReview extends CustomerReview {
  customerName: string;
}

export interface AdminNotification {
  id: string;
  titleFr: string;
  titleEn: string;
  bodyFr: string | null;
  bodyEn: string | null;
  isRead: boolean;
  createdAt: string;
}

export type AdminQuoteDetail = QuoteRequestDetail;
