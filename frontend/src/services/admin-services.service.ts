import type {
  AdminNfcJob,
  AdminNfcLink,
  AdminNotification,
  AdminQuoteListItem,
  AdminQuoteUpdate,
  AdminReview,
  AdminUserRow,
  PublicSiteContent,
  QuoteRequestDetail,
  SiteBanner,
  SiteFaq,
  SiteSettings,
} from '@printi/shared';
import { api } from '@/services/api';

export async function fetchAdminQuotes() {
  const response = await api.get<{ data: AdminQuoteListItem[] }>('/api/v1/admin/quotes');
  return response.data.data;
}

export async function fetchAdminQuote(reference: string) {
  const response = await api.get<{ data: QuoteRequestDetail }>(`/api/v1/admin/quotes/${reference}`);
  return response.data.data;
}

export async function deleteAdminQuote(reference: string) {
  await api.delete(`/api/v1/admin/quotes/${reference}`);
}

export async function updateAdminQuote(reference: string, input: AdminQuoteUpdate) {
  const response = await api.patch<{ data: QuoteRequestDetail }>(`/api/v1/admin/quotes/${reference}`, input);
  return response.data.data;
}

export async function convertAdminQuote(reference: string) {
  const response = await api.post<{ data: { quote: QuoteRequestDetail; orderReference: string } }>(
    `/api/v1/admin/quotes/${reference}/convert`,
  );
  return response.data.data;
}

export async function fetchAdminQuoteFile(reference: string, fileId: string) {
  const response = await api.get<Blob>(`/api/v1/admin/quotes/${reference}/files/${fileId}`, { responseType: 'blob' });
  return URL.createObjectURL(response.data);
}

export async function downloadAdminQuotePdf(reference: string) {
  const response = await api.get<Blob>(`/api/v1/admin/quotes/${reference}/pdf`, { responseType: 'blob' });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${reference}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function fetchAdminNfcJobs() {
  const response = await api.get<{ data: AdminNfcJob[] }>('/api/v1/admin/nfc/jobs');
  return response.data.data;
}

export async function updateAdminNfcJob(id: string, status: string, linkToProgram?: string | null) {
  const response = await api.patch<{ data: AdminNfcJob }>(`/api/v1/admin/nfc/jobs/${id}`, { status, linkToProgram });
  return response.data.data;
}

export async function fetchAdminNfcLinks() {
  const response = await api.get<{ data: AdminNfcLink[] }>('/api/v1/admin/nfc/links');
  return response.data.data;
}

export async function createAdminNfcLink(destinationUrl: string) {
  const response = await api.post<{ data: AdminNfcLink }>('/api/v1/admin/nfc/links', { destinationUrl });
  return response.data.data;
}

export async function updateAdminNfcLink(id: string, input: { destinationUrl?: string; isActive?: boolean }) {
  const response = await api.patch<{ data: AdminNfcLink }>(`/api/v1/admin/nfc/links/${id}`, input);
  return response.data.data;
}

export async function fetchAdminReviews() {
  const response = await api.get<{ data: AdminReview[] }>('/api/v1/admin/reviews');
  return response.data.data;
}

export async function updateAdminReview(id: string, status: string) {
  const response = await api.patch<{ data: AdminReview }>(`/api/v1/admin/reviews/${id}`, { status });
  return response.data.data;
}

export async function fetchAdminNotifications() {
  const response = await api.get<{ data: AdminNotification[] }>('/api/v1/admin/notifications');
  return response.data.data;
}

export async function markAdminNotificationRead(id: string) {
  const response = await api.patch<{ data: AdminNotification }>(`/api/v1/admin/notifications/${id}/read`);
  return response.data.data;
}

export async function fetchAdminBanners() {
  const response = await api.get<{ data: SiteBanner[] }>('/api/v1/admin/banners');
  return response.data.data;
}

export async function saveAdminBanner(input: Partial<SiteBanner> & { titleFr: string; titleEn: string }) {
  const response = await api.post<{ data: SiteBanner }>('/api/v1/admin/banners', input);
  return response.data.data;
}

export async function fetchAdminFaqs() {
  const response = await api.get<{ data: SiteFaq[] }>('/api/v1/admin/faqs');
  return response.data.data;
}

export async function saveAdminFaq(
  input: Partial<SiteFaq> & { questionFr: string; questionEn: string; answerFr: string; answerEn: string },
) {
  const response = await api.post<{ data: SiteFaq }>('/api/v1/admin/faqs', input);
  return response.data.data;
}

export async function fetchAdminSettings() {
  const response = await api.get<{ data: SiteSettings }>('/api/v1/admin/settings');
  return response.data.data;
}

export async function updateAdminSettings(input: SiteSettings) {
  const response = await api.patch<{ data: SiteSettings }>('/api/v1/admin/settings', input);
  return response.data.data;
}

export async function fetchAdminUsers() {
  const response = await api.get<{ data: AdminUserRow[] }>('/api/v1/admin/users');
  return response.data.data;
}

export async function updateAdminUserRoles(id: string, roles: string[]) {
  const response = await api.patch<{ data: AdminUserRow }>(`/api/v1/admin/users/${id}/roles`, { roles });
  return response.data.data;
}

export async function fetchSiteContent() {
  const response = await api.get<{ data: PublicSiteContent }>('/api/v1/content');
  return response.data.data;
}

export async function resolveNfcLink(code: string) {
  const response = await api.get<{ data: { destinationUrl: string; code: string } }>(`/api/v1/n/${code}`);
  return response.data.data;
}
