import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { getProductDescription, getProductName, getSellingPrice } from '@/features/catalog/locale';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useProducts } from '@/hooks/useCatalog';
import { useFavoritesStore } from '@/stores/favorites-store';

export function FavoritesPage({ embedded = false }: { embedded?: boolean }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);
  const addToCart = useAddToCart();
  const productsQuery = useProducts({ limit: 48, sort: 'popular' });
  const products = (productsQuery.data?.items ?? []).filter((product) =>
    favoriteIds.includes(product.id),
  );

  return (
    <main className={embedded ? '' : 'mx-auto max-w-7xl px-4 py-8'}>
      <h1 className="text-navy text-3xl font-semibold">{t('favorites.title')}</h1>
      {products.length === 0 ? (
        <div className="mt-6">
          <p className="text-muted">{t('favorites.empty')}</p>
          <Button asChild className="mt-4">
            <Link to="/boutique">{t('home.discover')}</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              name={getProductName(product, locale)}
              description={getProductDescription(product, locale)}
              priceMillimes={getSellingPrice(product)}
              imageSrc={product.imageSrc}
              imageAlt={getProductName(product, locale)}
              href={`/produit/${product.slug}`}
              addLabel={t('design.add')}
              favoriteLabel={t('design.favorite')}
              isFavorite
              onAdd={() => addToCart(product)}
              onToggleFavorite={() => toggleFavorite(product.id)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
