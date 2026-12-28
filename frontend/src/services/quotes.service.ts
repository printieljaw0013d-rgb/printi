import type { CreateQuoteRequest, QuoteRequestDetail, QuoteRequestSummary } from '@printi/shared';
import { api } from '@/services/api';

export async function createQuote(payload: CreateQuoteRequest, files: File[]) {
  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      form.append(key, String(value));
    }
  });
  files.forEach((file) => form.append('files', file));
  const response = await api.post<{ data: QuoteRequestDetail }>('/api/v1/quotes', form, {
    timeout: 60000,
  });
  return response.data.data;
}

export function quoteFileUrl(reference: string, fileId: string) {
  const baseURL = import.meta.env.VITE_API_URL || '';
  return `${baseURL}/api/v1/quotes/${reference}/files/${fileId}`;
}

export async function fetchQuote(reference: string) {
  const response = await api.get<{ data: QuoteRequestDetail }>(`/api/v1/quotes/${reference}`);
  return response.data.data;
}

export async function fetchAccountQuotes() {
  const response = await api.get<{ data: QuoteRequestSummary[] }>('/api/v1/account/quotes');
  return response.data.data;
}

export async function fetchAccountQuote(reference: string) {
  const response = await api.get<{ data: QuoteRequestDetail }>(`/api/v1/account/quotes/${reference}`);
  return response.data.data;
}

export async function acceptAccountQuote(reference: string) {
  const response = await api.post<{ data: QuoteRequestDetail }>(`/api/v1/account/quotes/${reference}/accept`);
  return response.data.data;
}

export async function rejectAccountQuote(reference: string) {
  const response = await api.post<{ data: QuoteRequestDetail }>(`/api/v1/account/quotes/${reference}/reject`);
  return response.data.data;
}
