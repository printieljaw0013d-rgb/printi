import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { AdminDashboardPage } from './AdminDashboardPage';

vi.mock('@/services/admin.service', () => ({
  fetchAdminDashboard: vi.fn(async () => ({
    range: '30d',
    from: '2026-11-29T00:00:00.000Z',
    to: '2026-12-28T23:59:59.999Z',
    kpis: {
      collectedRevenueMillimes: 69000,
      orderCount: 4,
      pendingOrders: 1,
      productionOrders: 1,
      deliveredOrders: 2,
      customerCount: 4,
      averageCartMillimes: 52250,
      outOfStockProducts: 1,
      quoteRequests: 1,
    },
    revenueSeries: [{ label: '2026-12-20', revenueMillimes: 32000, orders: 1 }],
    salesByCategory: [{ name: 'Décoration', value: 25000 }],
    topProducts: [{ name: 'Lampe Lune 3D', value: 1 }],
    ordersByStatus: [{ name: 'delivered', value: 2 }],
    salesByGovernorate: [{ name: 'Tunis', value: 32000 }],
    latestOrders: [
      {
        reference: 'PJ-2026-DEMO',
        customerName: 'Amira Ben Salah',
        status: 'delivered',
        totalMillimes: 32000,
        createdAt: '2026-12-20T10:00:00.000Z',
      },
    ],
    latestCustomers: [{ name: 'Amira Ben Salah', email: 'client@printi.tn', createdAt: '2026-12-20T10:00:00.000Z' }],
    stockAlerts: [{ slug: 'porte-cles-nfc-mini', nameFr: 'Porte-clés NFC mini', nameEn: 'Mini NFC keychain', stockQuantity: 0 }],
    latestQuotes: [{ reference: 'DV-2026-DEMO', projectName: 'Support mural logo', status: 'quote_sent', createdAt: '2026-12-21T09:00:00.000Z' }],
  })),
}));

describe('AdminDashboardPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
  });

  it('affiche les KPI et les listes du tableau de bord', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <I18nextProvider i18n={i18n}>
          <MemoryRouter>
            <AdminDashboardPage />
          </MemoryRouter>
        </I18nextProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('heading', { name: 'Tableau de bord' })).toBeInTheDocument();
    expect(screen.getByText("Chiffre d'affaires encaissé")).toBeInTheDocument();
    expect(screen.getByText('69,000 DT')).toBeInTheDocument();
    expect(screen.getByText('PJ-2026-DEMO')).toBeInTheDocument();
    expect(screen.getByText(/Porte-clés NFC mini/)).toBeInTheDocument();
    expect(screen.getByText(/Support mural logo/)).toBeInTheDocument();
  });
});
