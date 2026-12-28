import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { AdminQuotesPage } from './AdminQuotesPage';

vi.mock('@/services/admin-services.service', () => ({
  fetchAdminQuotes: vi.fn(async () => [
    {
      reference: 'DV-2026-DEMO',
      customerName: 'Amira Ben Salah',
      projectName: 'Support mural logo',
      description: 'Support mural logo',
      status: 'quote_sent',
      createdAt: '2026-12-21T09:00:00.000Z',
    },
  ]),
}));

describe('AdminQuotesPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
  });

  it('affiche les demandes de devis', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <I18nextProvider i18n={i18n}>
          <MemoryRouter>
            <AdminQuotesPage />
          </MemoryRouter>
        </I18nextProvider>
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Amira Ben Salah')).toBeInTheDocument();
    expect(screen.getByText('Support mural logo')).toBeInTheDocument();
  });
});
