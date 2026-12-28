import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { useCartStore } from '@/stores/cart-store';
import { ProductPage } from './ProductPage';

const productDetail = {
  id: 'demo-carte-nfc-personnalisee',
  slug: 'carte-nfc-personnalisee',
  sku: 'PJ-CARTE-NFC',
  nameFr: 'Carte NFC personnalisée',
  nameEn: 'Custom NFC card',
  shortDescriptionFr: 'Partagez vos coordonnées en un geste.',
  shortDescriptionEn: 'Share your details in one tap.',
  priceMillimes: 35000,
  promoPriceMillimes: null,
  imageSrc: '/images/carte-nfc-personnalisee.jpg',
  categorySlug: 'cartes-nfc',
  stockQuantity: 40,
  isCustomizable: true,
  isFeatured: true,
  isNew: false,
  colorSlugs: ['noir', 'blanc', 'bleu-marine', 'orange'],
  descriptionFr: 'Carte NFC élégante pour partager vos coordonnées.',
  descriptionEn: 'Elegant NFC card to share your details.',
  images: [
    { src: '/images/carte-nfc-personnalisee.jpg', altFr: 'Carte 1', altEn: 'Card 1' },
    { src: '/images/carte-nfc-personnalisee.jpg', altFr: 'Carte 2', altEn: 'Card 2' },
    { src: '/images/carte-nfc-personnalisee.jpg', altFr: 'Carte 3', altEn: 'Card 3' },
  ],
  variants: [
    { id: 'v-noir', sku: 'PJ-CARTE-NFC-NOIR', colorSlug: 'noir', priceMillimes: null, stockQuantity: 40 },
  ],
  customizationFields: [
    {
      key: 'color',
      type: 'color',
      labelFr: 'Couleur',
      labelEn: 'Color',
      required: true,
      maxLength: null,
      priceDeltaMillimes: 0,
      defaultValue: 'noir',
      acceptedFileTypes: null,
      options: [
        { value: 'noir', labelFr: 'Noir', labelEn: 'Black', priceDeltaMillimes: 0 },
        { value: 'orange', labelFr: 'Orange', labelEn: 'Orange', priceDeltaMillimes: 2000 },
      ],
    },
    {
      key: 'company_name',
      type: 'text',
      labelFr: 'Votre nom ou entreprise',
      labelEn: 'Your name or company',
      required: true,
      maxLength: 80,
      priceDeltaMillimes: 0,
      defaultValue: null,
      acceptedFileTypes: null,
      options: [],
    },
    {
      key: 'target_url',
      type: 'url',
      labelFr: 'Lien à programmer',
      labelEn: 'Link to program',
      required: true,
      maxLength: 300,
      priceDeltaMillimes: 0,
      defaultValue: null,
      acceptedFileTypes: null,
      options: [],
    },
  ],
  specsFr: ['SKU : PJ-CARTE-NFC'],
  specsEn: ['SKU: PJ-CARTE-NFC'],
  highlightsFr: ['Partage rapide et sans application'],
  highlightsEn: ['Fast sharing without an app'],
  nfcFr: 'Compatible NFC.',
  nfcEn: 'NFC compatible.',
  similar: [],
};

vi.mock('@/services/catalog.service', () => ({
  fetchCategories: vi.fn(async () => [
    {
      id: 'cat-cartes-nfc',
      slug: 'cartes-nfc',
      nameFr: 'Cartes NFC',
      nameEn: 'NFC cards',
      descriptionFr: null,
      descriptionEn: null,
      sortOrder: 2,
    },
  ]),
  fetchColors: vi.fn(async () => [
    { id: 'color-noir', slug: 'noir', nameFr: 'Noir', nameEn: 'Black', hex: '#111111' },
    { id: 'color-orange', slug: 'orange', nameFr: 'Orange', nameEn: 'Orange', hex: '#FF7900' },
  ]),
  fetchProducts: vi.fn(),
  fetchProduct: vi.fn(async () => productDetail),
  quoteProduct: vi.fn(async () => ({
    unitPriceMillimes: 35000,
    totalMillimes: 35000,
    quantity: 1,
    inStock: true,
  })),
}));

function renderProduct() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={client}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/produit/carte-nfc-personnalisee']}>
          <Routes>
            <Route path="/produit/:slug" element={<ProductPage />} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

describe('ProductPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
    useCartStore.getState().clear();
  });

  it('affiche la fiche, les couleurs et les onglets', async () => {
    renderProduct();

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Carte NFC personnalisée',
    );
    expect(screen.getByText('35,000 DT')).toBeInTheDocument();
    expect(screen.getByText('En stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Noir' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Compatibilité NFC' })).toBeInTheDocument();
  });

  it('ajoute une carte personnalisée au panier', async () => {
    const user = userEvent.setup();
    renderProduct();

    await screen.findByRole('heading', { level: 1 });
    await user.type(screen.getByLabelText('Votre nom ou entreprise'), 'Printi');
    await user.type(screen.getByLabelText('Lien à programmer'), 'https://printi.tn');
    await user.click(screen.getByRole('button', { name: 'Ajouter au panier' }));

    expect(useCartStore.getState().count()).toBe(1);
    expect(useCartStore.getState().items[0]?.customizations?.company_name).toBe('Printi');
  });
});
