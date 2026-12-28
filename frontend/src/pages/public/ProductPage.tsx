import { CheckCircle2, CreditCard, Home, Pencil, ShoppingCart, Truck, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import type { CatalogProductDetail } from '@printi/shared';
import { Price } from '@/components/common/Price';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import {
  getCategoryName,
  getProductDescription,
  getProductHighlights,
  getProductLongDescription,
  getProductName,
  getProductNfc,
  getProductSpecs,
  getSellingPrice,
} from '@/features/catalog/locale';
import { ProductCustomization } from '@/features/product/ProductCustomization';
import { ProductGallery } from '@/features/product/ProductGallery';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useCategories, useColors, useProduct, useProductQuote } from '@/hooks/useCatalog';
import { quoteProduct, uploadCustomizationFile } from '@/services/catalog.service';
import { useCartStore } from '@/stores/cart-store';
import { useFavoritesStore } from '@/stores/favorites-store';
import { notify } from '@/utils/notify';

const NFC_CATEGORIES = ['cartes-nfc', 'porte-cles-nfc', 'plaques-nfc'];

function initialValues(product: CatalogProductDetail) {
  return Object.fromEntries(
    product.customizationFields.map((field) => [field.key, field.defaultValue ?? '']),
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const productQuery = useProduct(slug);

  if (productQuery.isLoading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16">
        <p className="text-muted">{t('product.loading')}</p>
      </main>
    );
  }

  if (!productQuery.data) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-navy text-2xl font-semibold">{t('product.missing')}</h1>
        <Button asChild className="mt-4">
          <Link to="/boutique">{t('home.discover')}</Link>
        </Button>
      </main>
    );
  }

  return <ProductPageContent key={productQuery.data.id} product={productQuery.data} />;
}

function ProductPageContent({ product }: { product: CatalogProductDetail }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const navigate = useNavigate();
  const categoriesQuery = useCategories();
  const colorsQuery = useColors();
  const [quantity, setQuantity] = useState(1);
  const [values, setValues] = useState<Record<string, string>>(() => initialValues(product));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tab, setTab] = useState('description');
  const addItem = useCartStore((state) => state.addItem);
  const addToCart = useAddToCart();
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  const currentValues = values;
  const colorSlug = currentValues.color;
  const requiredReady = product.customizationFields.every(
    (field) => !field.required || currentValues[field.key]?.trim(),
  );
  const quoteQuery = useProductQuote(
    product.slug,
    { quantity, colorSlug, customizations: currentValues },
    requiredReady,
  );

  const category = categoriesQuery.data?.find((item) => item.slug === product.categorySlug);
  const nfcText = getProductNfc(product, locale);
  const displayedPrice = quoteQuery.data?.unitPriceMillimes ?? getSellingPrice(product);
  const inStock = product.stockQuantity > 0;
  const tabs = useMemo(() => {
    const items = [
      { id: 'description', label: t('product.tabDescription') },
      { id: 'specs', label: t('product.tabSpecs') },
    ];
    if (nfcText) items.push({ id: 'nfc', label: t('product.tabNfc') });
    items.push({ id: 'delivery', label: t('product.tabDelivery') });
    items.push({ id: 'reviews', label: t('product.tabReviews') });
    return items;
  }, [nfcText, t]);

  const currentProduct = product;
  const favorite = favoriteIds.includes(currentProduct.id);
  const categoryHref = NFC_CATEGORIES.includes(currentProduct.categorySlug)
    ? '/boutique?categorie=nfc'
    : `/boutique?categorie=${currentProduct.categorySlug}`;
  const categoryLabel = NFC_CATEGORIES.includes(currentProduct.categorySlug)
    ? t('nav.nfc')
    : category
      ? getCategoryName(category, locale)
      : currentProduct.categorySlug;

  function validate() {
    const nextErrors: Record<string, string> = {};
    for (const field of currentProduct.customizationFields) {
      if (field.required && !currentValues[field.key]?.trim()) {
        nextErrors[field.key] = t('product.required');
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function addConfigured(goToCart: boolean) {
    if (!inStock || !validate()) {
      return;
    }

    try {
      const quote = await quoteProduct(currentProduct.slug, {
        quantity,
        colorSlug,
        customizations: currentValues,
      });

      addItem(
        {
          productId: currentProduct.id,
          slug: currentProduct.slug,
          name: getProductName(currentProduct, locale),
          imageSrc: currentProduct.imageSrc,
          priceMillimes: quote.unitPriceMillimes,
          colorSlug,
          customizations: currentValues,
        },
        quantity,
      );
    } catch {
      notify.error(t('product.quoteError'));
      return;
    }
    notify.success(t('design.added'));
    if (goToCart) {
      navigate('/panier');
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <nav className="text-muted mb-5 flex flex-wrap items-center gap-2 text-sm">
        <Link to="/" className="text-orange inline-flex items-center gap-1">
          <Home className="h-4 w-4" />
          {t('nav.home')}
        </Link>
        <span>/</span>
        <Link to={categoryHref} className="text-orange">
          {categoryLabel}
        </Link>
        <span>/</span>
        <span>{getProductName(currentProduct, locale)}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery
          images={currentProduct.images}
          locale={locale}
          favorite={favorite}
          favoriteLabel={favorite ? t('product.unfavorite') : t('product.favorite')}
          onToggleFavorite={() => toggleFavorite(currentProduct.id)}
        />

        <div>
          <h1 className="text-navy text-3xl font-semibold">{getProductName(currentProduct, locale)}</h1>
          <Price millimes={displayedPrice} className="mt-2 block text-2xl" />
          <p className="text-muted mt-3">{getProductDescription(currentProduct, locale)}</p>
          <p className={`mt-3 inline-flex items-center gap-2 text-sm ${inStock ? 'text-success' : 'text-danger'}`}>
            <CheckCircle2 className="h-4 w-4" />
            {inStock ? t('product.inStock') : t('product.outOfStock')}
          </p>

          <ProductCustomization
            fields={currentProduct.customizationFields}
            values={currentValues}
            colors={colorsQuery.data ?? []}
            locale={locale}
            errors={errors}
            onChange={(key, value) => {
              setValues((state) => ({ ...state, [key]: value }));
              setErrors((state) => ({ ...state, [key]: '' }));
            }}
          />

          {currentProduct.isCustomizable ? (
            <label className="border-border text-muted mt-4 flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-3 py-3 text-center text-sm">
              {currentValues.reference_photo
                ? currentValues.reference_photo.split('/').pop()
                : t('product.referencePhoto')}
              <input
                type="file"
                className="sr-only"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  try {
                    const uploaded = await uploadCustomizationFile(file);
                    setValues((state) => ({ ...state, reference_photo: uploaded.url }));
                  } catch {
                    notify.error(t('product.fileError'));
                  }
                }}
              />
            </label>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-navy text-sm font-medium">{t('product.quantity')}</span>
            <QuantityStepper
              value={quantity}
              max={Math.max(1, currentProduct.stockQuantity)}
              onChange={setQuantity}
            />
            <Button disabled={!inStock} onClick={() => void addConfigured(false)}>
              <ShoppingCart className="h-4 w-4" />
              {t('product.add')}
            </Button>
            <Button variant="secondary" disabled={!inStock} onClick={() => void addConfigured(true)}>
              <Zap className="h-4 w-4" />
              {t('product.buyNow')}
            </Button>
          </div>

          <div className="text-muted mt-5 grid gap-3 text-sm sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Truck className="text-orange h-4 w-4" />
              {t('product.delivery')}
            </p>
            <p className="flex items-center gap-2">
              <Pencil className="text-orange h-4 w-4" />
              {t('product.local')}
            </p>
            <p className="flex items-center gap-2">
              <CreditCard className="text-orange h-4 w-4" />
              {t('product.cod')}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <div className="border-border flex flex-wrap gap-4 border-b">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`border-b-2 px-1 pb-2 text-sm font-medium ${
                tab === item.id ? 'border-orange text-orange' : 'text-navy border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="text-muted text-sm leading-6">
            {tab === 'description' ? <p>{getProductLongDescription(currentProduct, locale)}</p> : null}
            {tab === 'specs' ? (
              <ul className="list-disc space-y-1 pl-5">
                {getProductSpecs(currentProduct, locale).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {tab === 'nfc' ? <p>{nfcText}</p> : null}
            {tab === 'delivery' ? <p>{t('product.deliveryText')}</p> : null}
            {tab === 'reviews' ? <p>{t('product.reviewsEmpty')}</p> : null}
          </div>
          {tab === 'description' ? (
            <ul className="space-y-2 text-sm">
              {getProductHighlights(currentProduct, locale).map((item) => (
                <li key={item} className="text-navy flex items-start gap-2">
                  <CheckCircle2 className="text-orange mt-0.5 h-4 w-4 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {currentProduct.similar.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-navy mb-4 text-2xl font-semibold">{t('product.similar')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {currentProduct.similar.map((item) => (
              <ProductCard
                key={item.id}
                name={getProductName(item, locale)}
                description={getProductDescription(item, locale)}
                priceMillimes={getSellingPrice(item)}
                imageSrc={item.imageSrc}
                imageAlt={getProductName(item, locale)}
                href={`/produit/${item.slug}`}
                addLabel={t('design.add')}
                favoriteLabel={t('design.favorite')}
                isFavorite={favoriteIds.includes(item.id)}
                onAdd={() => addToCart(item)}
                onToggleFavorite={() => toggleFavorite(item.id)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
