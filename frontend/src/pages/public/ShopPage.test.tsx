import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { ShopPage } from './ShopPage';

vi.mock('@/services/catalog.service', () => ({
  fetchCategories: vi.fn(async () => [
    {
      id: 'cat-decoration',
      slug: 'decoration',
      nameFr: 'Décoration',
      nameEn: 'Decoration',
      descriptionFr: null,
      descriptionEn: null,
      sortOrder: 4,
    },
  ]),
  fetchColors: vi.fn(async () => [
    { id: 'color-orange', slug: 'orange', nameFr: 'Orange', nameEn: 'Orange', hex: '#FF7900' },
  ]),
  fetchProducts: vi.fn(async () => ({
    items: [
      {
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
      },
    ],
    page: 1,
    limit: 9,
    total: 1,
    totalPages: 1,
    minPriceMillimes: 25000,
    maxPriceMillimes: 25000,
  })),
  fetchProduct: vi.fn(),
}));

describe('ShopPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
  });

  it('affiche le titre, les filtres et un produit', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={client}>
        <I18nextProvider i18n={i18n}>
          <MemoryRouter>
            <ShopPage />
          </MemoryRouter>
        </I18nextProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tous nos produits');
    expect(await screen.findByText('Lampe Lune 3D')).toBeInTheDocument();
    expect(screen.getByText('Catégories')).toBeInTheDocument();
    expect(screen.getByText('1 produit(s)')).toBeInTheDocument();
  });
});
