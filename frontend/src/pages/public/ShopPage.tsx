import type { CatalogSort } from '@printi/shared';
import { SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { CatalogFilters, type CatalogFilterValues } from '@/components/shop/CatalogFilters';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getProductDescription, getProductName, getSellingPrice } from '@/features/catalog/locale';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useProducts } from '@/hooks/useCatalog';
import { useFavoritesStore } from '@/stores/favorites-store';

const DEFAULT_MIN = 10000;
const DEFAULT_MAX = 150000;

function readNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function ShopPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const addToCart = useAddToCart();
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  const query = params.get('q') ?? '';
  const category = params.get('categorie') ?? '';
  const sort = (params.get('tri') as CatalogSort | null) ?? 'popular';
  const page = readNumber(params.get('page'), 1);
  const minPrice = readNumber(params.get('min'), DEFAULT_MIN);
  const maxPrice = readNumber(params.get('max'), DEFAULT_MAX);
  const color = params.get('couleur') ?? '';
  const inStock = params.get('stock') === '1';

  const productsQuery = useProducts({
    ...(query ? { q: query } : {}),
    ...(category ? { category } : {}),
    minPrice,
    maxPrice,
    ...(color ? { color } : {}),
    ...(inStock ? { inStock: true } : {}),
    sort,
    page,
    limit: 9,
  });

  const bounds = useMemo(
    () => ({
      min: DEFAULT_MIN,
      max: DEFAULT_MAX,
    }),
    [],
  );

  const filterValues: CatalogFilterValues = {
    category,
    minPrice,
    maxPrice,
    color,
    inStock,
  };

  function updateParams(next: Record<string, string | null>, resetPage = true) {
    const updated = new URLSearchParams(params);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) updated.delete(key);
      else updated.set(key, value);
    });
    if (resetPage) updated.delete('page');
    setParams(updated);
  }

  function applyFilters(values: CatalogFilterValues) {
    updateParams({
      categorie: values.category || null,
      min: values.minPrice === DEFAULT_MIN ? null : String(values.minPrice),
      max: values.maxPrice === DEFAULT_MAX ? null : String(values.maxPrice),
      couleur: values.color || null,
      stock: values.inStock ? '1' : null,
    });
  }

  function resetFilters() {
    setParams(query ? { q: query } : {});
  }

  const data = productsQuery.data;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-muted text-sm">
        <Link to="/" className="hover:text-orange">
          {t('nav.home')}
        </Link>{' '}
        / {t('nav.shop')}
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-navy text-3xl font-semibold">
          {t('shop.titleBefore')} <span className="text-orange">{t('shop.titleAccent')}</span>
        </h1>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Input
            value={query}
            placeholder={t('nav.search')}
            aria-label={t('nav.search')}
            className="sm:w-64"
            onChange={(event) => updateParams({ q: event.target.value || null })}
          />
          <Select
            aria-label={t('shop.sort')}
            value={sort}
            onChange={(event) => updateParams({ tri: event.target.value })}
          >
            <option value="popular">{t('shop.sortPopular')}</option>
            <option value="price-asc">{t('shop.sortPriceAsc')}</option>
            <option value="price-desc">{t('shop.sortPriceDesc')}</option>
            <option value="new">{t('shop.sortNew')}</option>
          </Select>
        </div>
      </div>

      <div className="mt-6 lg:hidden">
        <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontal className="h-4 w-4" />
              {t('shop.filters')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t('shop.filters')}</DialogTitle>
            </DialogHeader>
            <CatalogFilters
              values={filterValues}
              bounds={bounds}
              onChange={applyFilters}
              onReset={resetFilters}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="hidden lg:block">
          <CatalogFilters
            values={filterValues}
            onChange={applyFilters}
            bounds={bounds}
            onReset={resetFilters}
          />
        </div>

        <section>
          <p className="text-muted mb-4 text-sm">
            {t('shop.results', { count: data?.total ?? 0 })}
          </p>

          {productsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-72 w-full" />
              ))}
            </div>
          ) : null}

          {productsQuery.isError ? (
            <p className="text-danger">{t('shop.error')}</p>
          ) : null}

          {data && data.items.length === 0 ? (
            <p className="text-muted">{t('shop.empty')}</p>
          ) : null}

          {data && data.items.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((product) => (
                <ProductCard
                  key={product.id}
                  name={getProductName(product, locale)}
                  description={getProductDescription(product, locale)}
                  priceMillimes={getSellingPrice(product)}
                  imageSrc={product.imageSrc}
                  imageAlt={getProductName(product, locale)}
                  href={`/produit/${product.slug}`}
                  badge={
                    product.isFeatured
                      ? t('design.bestseller')
                      : product.isNew
                        ? t('design.new')
                        : undefined
                  }
                  addLabel={t('design.add')}
                  favoriteLabel={t('design.favorite')}
                  isFavorite={favoriteIds.includes(product.id)}
                  onAdd={() => addToCart(product)}
                  onToggleFavorite={() => toggleFavorite(product.id)}
                />
              ))}
            </div>
          ) : null}

          {data && data.totalPages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => updateParams({ page: String(page - 1) }, false)}
              >
                {t('shop.prev')}
              </Button>
              <span className="text-sm">
                {page} / {data.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= data.totalPages}
                onClick={() => updateParams({ page: String(page + 1) }, false)}
              >
                {t('shop.next')}
              </Button>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
