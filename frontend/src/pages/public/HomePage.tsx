import {
  ArrowRight,
  Box,
  CheckCircle2,
  KeyRound,
  Nfc,
  Pencil,
  PencilRuler,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getProductDescription, getProductName, getSellingPrice } from '@/features/catalog/locale';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useProducts } from '@/hooks/useCatalog';
import { fetchSiteContent } from '@/services/admin-services.service';
import { useFavoritesStore } from '@/stores/favorites-store';
import type { CatalogProduct } from '@printi/shared';

const categories = [
  {
    key: 'print3d',
    href: '/boutique?categorie=impression-3d',
    icon: Box,
    image: '/images/categorie-impression-3d.jpg',
  },
  {
    key: 'nfcCards',
    href: '/boutique?categorie=cartes-nfc',
    icon: Nfc,
    image: '/images/categorie-cartes-nfc.jpg',
  },
  {
    key: 'nfcKeys',
    href: '/boutique?categorie=porte-cles-nfc',
    icon: KeyRound,
    image: '/images/categorie-porte-cles-nfc.jpg',
  },
  {
    key: 'custom',
    href: '/sur-mesure',
    icon: PencilRuler,
    image: '/images/categorie-personnalisation.jpg',
  },
] as const;

export function HomePage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const addToCart = useAddToCart();
  const bestsellersQuery = useProducts({ featured: true, sort: 'popular', limit: 4 });
  const newsQuery = useProducts({ isNew: true, sort: 'new', limit: 4 });
  const bestsellers = bestsellersQuery.data?.items ?? [];
  const news = newsQuery.data?.items ?? [];
  const contentQuery = useQuery({ queryKey: ['site-content'], queryFn: fetchSiteContent, retry: false });
  const banner = contentQuery.data?.banner;
  const faqs = contentQuery.data?.faqs ?? [];

  return (
    <main>
      <section className="relative overflow-hidden bg-navy-dark text-white">
        <img
          src="/images/hero-home.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-dark via-navy-dark/55 to-navy-dark/10" />
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-navy-dark via-navy-dark/40 to-transparent md:w-3/4" />
        <div className="relative mx-auto flex min-h-[340px] max-w-7xl flex-col justify-center px-4 py-16 md:min-h-[420px]">
          <h1 className="max-w-xl text-4xl font-semibold md:text-5xl">
            {banner ? (locale === 'en' ? banner.titleEn : banner.titleFr) : (
              <>
                {t('home.heroTitleBefore')}{' '}
                <span className="text-orange">{t('home.heroTitleAccent')}</span>
              </>
            )}
          </h1>
          <p className="mt-4 max-w-lg text-white/85">
            {banner
              ? locale === 'en'
                ? banner.subtitleEn
                : banner.subtitleFr
              : t('home.heroSubtitle')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/boutique">
                <ShoppingCart className="h-4 w-4" />
                {t('home.discover')}
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-white bg-transparent text-white hover:bg-white/10">
              <Link to="/sur-mesure">
                <Pencil className="h-4 w-4" />
                {t('home.create')}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-8 md:grid-cols-2 xl:grid-cols-4">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.key}
              to={category.href}
              className="border-border bg-surface flex items-center gap-3 rounded-[12px] border p-4 transition-shadow hover:shadow-sm"
            >
              <Icon className="text-orange h-6 w-6 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-navy font-semibold">{t(`home.categories.${category.key}.title`)}</p>
                <p className="text-muted text-xs leading-5">{t(`home.categories.${category.key}.text`)}</p>
                <ArrowRight className="text-orange mt-2 h-4 w-4" />
              </div>
              <img
                src={category.image}
                alt=""
                className="h-16 w-16 rounded-lg object-cover"
              />
            </Link>
          );
        })}
      </section>

      <ProductSection
        title={t('home.bestsellers')}
        products={bestsellers}
        loading={bestsellersQuery.isLoading}
        locale={locale}
        addToCart={addToCart}
        showAll
      />

      <ProductSection
        title={t('home.news')}
        products={news}
        loading={newsQuery.isLoading}
        locale={locale}
        addToCart={addToCart}
      />

      <section className="bg-surface py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-navy text-2xl font-semibold">{t('home.howTitle')}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {(['choose', 'customize', 'receive'] as const).map((step, index) => (
              <Card key={step} className="p-5">
                <p className="text-orange text-sm font-semibold">0{index + 1}</p>
                <h3 className="text-navy mt-2 font-semibold">{t(`home.how.${step}.title`)}</h3>
                <p className="text-muted mt-2 text-sm">{t(`home.how.${step}.text`)}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-navy text-2xl font-semibold">{t('home.whyTitle')}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {(['local', 'nfc', 'delivery'] as const).map((item) => (
            <div key={item} className="flex gap-3">
              <CheckCircle2 className="text-success mt-1 h-5 w-5 shrink-0" />
              <div>
                <h3 className="text-navy font-semibold">{t(`home.why.${item}.title`)}</h3>
                <p className="text-muted text-sm">{t(`home.why.${item}.text`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-navy text-2xl font-semibold">{t('home.reviewsTitle')}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((index) => (
              <Card key={index} className="p-5">
                <div className="text-orange flex gap-1">
                  {Array.from({ length: 5 }).map((_, star) => (
                    <Star key={star} className="h-4 w-4 fill-orange" />
                  ))}
                </div>
                <p className="text-ink mt-3 text-sm">{t(`home.reviews.${index}.text`)}</p>
                <p className="text-navy mt-3 text-sm font-semibold">{t(`home.reviews.${index}.name`)}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-navy text-2xl font-semibold">{t('home.faqTitle')}</h2>
        <div className="mt-6 space-y-3">
          {(faqs.length
            ? faqs.map((faq) => ({
                key: faq.id,
                q: locale === 'en' ? faq.questionEn : faq.questionFr,
                a: locale === 'en' ? faq.answerEn : faq.answerFr,
              }))
            : [1, 2, 3].map((index) => ({
                key: String(index),
                q: t(`home.faq.${index}.q`),
                a: t(`home.faq.${index}.a`),
              }))
          ).map((item) => (
            <details key={item.key} className="border-border rounded-[12px] border bg-white p-4">
              <summary className="text-navy cursor-pointer font-medium">{item.q}</summary>
              <p className="text-muted mt-2 text-sm">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}

function ProductSection({
  title,
  products,
  loading = false,
  locale,
  addToCart,
  showAll = false,
}: {
  title: string;
  products: CatalogProduct[];
  loading?: boolean;
  locale: string;
  addToCart: ReturnType<typeof useAddToCart>;
  showAll?: boolean;
}) {
  const { t } = useTranslation();
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const toggleFavorite = useFavoritesStore((state) => state.toggle);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-navy text-2xl font-semibold">{title}</h2>
        {showAll ? (
          <Link to="/boutique" className="text-orange inline-flex items-center gap-1 text-sm font-medium">
            {t('home.seeShop')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-72 w-full" />)
          : null}
        {products.map((product) => (
          <ProductCard
            key={product.id}
            name={getProductName(product, locale)}
            description={getProductDescription(product, locale)}
            priceMillimes={getSellingPrice(product)}
            imageSrc={product.imageSrc}
            imageAlt={getProductName(product, locale)}
            href={`/produit/${product.slug}`}
            badge={product.isFeatured ? t('design.bestseller') : product.isNew ? t('design.new') : undefined}
            addLabel={t('design.add')}
            favoriteLabel={t('design.favorite')}
            isFavorite={favoriteIds.includes(product.id)}
            onAdd={() => addToCart(product)}
            onToggleFavorite={() => toggleFavorite(product.id)}
          />
        ))}
      </div>
    </section>
  );
}
