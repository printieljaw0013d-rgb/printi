import { useQuery } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Input } from '@/components/ui/input';
import { archiveAdminProduct, fetchAdminCategories, fetchAdminProducts } from '@/services/admin-catalog.service';
import { notify } from '@/utils/notify';

export function AdminProductsPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const [q, setQ] = useState('');
  const productsQuery = useQuery({
    queryKey: ['admin-products', q],
    queryFn: () => fetchAdminProducts({ q: q || undefined, page: 1, limit: 100 }),
  });
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories });
  const collections = useMemo(() => {
    return new Map(
      (categoriesQuery.data ?? []).map((category) => [
        category.slug,
        locale === 'en' ? category.nameEn : category.nameFr,
      ]),
    );
  }, [categoriesQuery.data, locale]);
  const products = (productsQuery.data?.items ?? []).filter((product) => !product.isArchived);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.products')}</h1>
          <p className="text-muted mt-2 text-sm">{t('admin.catalog.catalogHint')}</p>
        </div>
        <Link
          to="/admin/produits/nouveau"
          className="bg-orange hover:bg-orange-hover inline-flex h-11 items-center rounded-[10px] px-4 text-sm font-medium text-white"
        >
          + {t('admin.catalog.newProduct')}
        </Link>
      </div>
      <Input
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder={t('admin.catalog.searchProduct')}
        className="max-w-sm bg-white"
      />
      {!productsQuery.data ? (
        <p className="text-muted">{t('admin.catalog.loading')}</p>
      ) : (
        <div className="overflow-x-auto rounded-[12px] border bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-muted text-xs uppercase">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium">{t('admin.catalog.product')}</th>
                <th className="px-4 py-3 font-medium">{t('admin.catalog.collection')}</th>
                <th className="px-4 py-3 font-medium">{t('admin.catalog.formats')}</th>
                <th className="px-4 py-3 font-medium">{t('admin.catalog.price')}</th>
                <th className="px-4 py-3 font-medium">{t('admin.catalog.stock')}</th>
                <th className="px-4 py-3 text-right font-medium">{t('admin.catalog.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const formats = product.variants
                  .map((variant) => variant.colorSlug)
                  .filter(Boolean)
                  .join(', ');
                return (
                  <tr key={product.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {product.imageSrc ? (
                          <img src={product.imageSrc} alt="" className="h-12 w-12 rounded-[8px] object-cover" />
                        ) : (
                          <div className="bg-surface h-12 w-12 rounded-[8px]" />
                        )}
                        <div>
                          <p className="text-navy font-medium">{locale === 'en' ? product.nameEn : product.nameFr}</p>
                          <p className="text-muted text-xs">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-muted px-4 py-3">
                      {collections.get(product.categorySlug) ?? product.categorySlug}
                    </td>
                    <td className="text-muted px-4 py-3">{formats || product.sku}</td>
                    <td className="px-4 py-3">
                      <Price millimes={product.promoPriceMillimes ?? product.priceMillimes} className="text-sm" />
                    </td>
                    <td className="text-muted px-4 py-3">
                      {product.stockQuantity > 0 ? t('admin.catalog.inStock') : t('admin.catalog.outOfStock')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-3">
                        <Link to={`/admin/produits/${product.id}`} aria-label={t('admin.catalog.edit')} className="text-navy">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          aria-label={t('admin.catalog.delete')}
                          className="text-danger"
                          onClick={async () => {
                            await archiveAdminProduct(product.id);
                            notify.success(t('admin.catalog.archivedOk'));
                            await productsQuery.refetch();
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
