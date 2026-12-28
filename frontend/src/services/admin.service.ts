import type { AdminDashboard, DashboardRange } from '@printi/shared';
import { api } from '@/services/api';

export async function fetchAdminDashboard(params: {
  range: DashboardRange;
  from?: string;
  to?: string;
}) {
  const response = await api.get<{ data: AdminDashboard }>('/api/v1/admin/dashboard', { params });
  return response.data.data;
}
