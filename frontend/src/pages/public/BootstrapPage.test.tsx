import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { BootstrapPage } from './BootstrapPage';

vi.mock('@/hooks/useHealth', () => ({
  useHealth: () => ({
    isLoading: false,
    isSuccess: true,
    isError: false,
    data: {
      status: 'ok',
      service: 'printi-el-jaw-api',
      version: '0.1.0',
      timestamp: '2026-12-28T00:00:00.000Z',
      timezone: 'Africa/Tunis',
      uptimeSeconds: 12,
      environment: 'test',
    },
    refetch: vi.fn(),
  }),
}));

describe('BootstrapPage', () => {
  it('affiche la marque et le statut API', () => {
    const client = new QueryClient();

    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <QueryClientProvider client={client}>
            <BootstrapPage />
          </QueryClientProvider>
        </MemoryRouter>
      </I18nextProvider>,
    );

    expect(screen.getByText('Printi_el_Jaw')).toBeInTheDocument();
    expect(screen.getByText('API connectée')).toBeInTheDocument();
    expect(screen.getByText('printi-el-jaw-api')).toBeInTheDocument();
  });
});
