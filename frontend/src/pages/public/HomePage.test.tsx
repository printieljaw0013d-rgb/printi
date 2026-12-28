import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicLayout } from '@/layouts/PublicLayout';
import i18n from '@/i18n';
import { useCartStore } from '@/stores/cart-store';
import { useFavoritesStore } from '@/stores/favorites-store';
import { HomePage } from './HomePage';

const catalogProduct = {
  id: 'demo-lampe-lune-3d',
  slug: 'lampe-lune-3d',
  sku: 'PJ-LUNE-3D',
  nameFr: 'Lampe Lune 3D',
  nameEn: '3D Moon Lamp',
  shortDescriptionFr: 'Lampe décorative imprimée en 3D (Ø 15 cm).',
  shortDescriptionEn: 'Decorative 3D printed lamp (Ø 15 cm).',
  priceMillimes: 25000,
  promoPriceMillimes: null,
  imageSrc: '/images/lampe-lune-3d.jpg',
  categorySlug: 'decoration',
  stockQuantity: 18,
  isCustomizable: false,
  isFeatured: true,
  isNew: false,
  colorSlugs: ['blanc'],
};

vi.mock('@/services/catalog.service', () => ({
  fetchCategories: vi.fn(async () => []),
  fetchColors: vi.fn(async () => []),
  fetchProducts: vi.fn(async () => ({
    items: [catalogProduct],
    page: 1,
    limit: 4,
    total: 1,
    totalPages: 1,
    minPriceMillimes: 25000,
    maxPriceMillimes: 25000,
  })),
  fetchProduct: vi.fn(async () => catalogProduct),
}));

function renderHome() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('HomePage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
    useCartStore.getState().clear();
    useFavoritesStore.setState({ ids: [] });
  });

  it('affiche le hero, les catégories et les meilleures ventes', async () => {
    renderHome();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("De l'idée à l'objet.");
    expect(screen.getAllByText('Livraison partout en Tunisie').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Nos meilleures ventes' })).toBeInTheDocument();
    expect((await screen.findAllByText('Lampe Lune 3D')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('25,000 DT').length).toBeGreaterThan(0);
    expect(screen.getByText('Cartes NFC')).toBeInTheDocument();
  });

  it('ajoute un produit standard au panier', async () => {
    const user = userEvent.setup();
    renderHome();

    await user.click((await screen.findAllByRole('button', { name: 'Ajouter' }))[0]!);

    expect(useCartStore.getState().count()).toBe(1);
    expect(screen.getAllByLabelText('Panier').some((link) => link.textContent?.includes('1'))).toBe(
      true,
    );
  });
});
