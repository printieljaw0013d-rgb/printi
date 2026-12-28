import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { archiveAdminProduct, fetchAdminProducts } from '@/services/admin-catalog.service';
import { notify } from '@/utils/notify';

export function AdminProductsPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const productsQuery = useQuery({
    queryKey: ['admin-products', q, page],
    queryFn: () => fetchAdminProducts({ q: q || undefined, page, limit: 10 }),
  });
  const data = productsQuery.data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.products')}</h1>
        <Button asChild>
          <Link to="/admin/produits/nouveau">{t('admin.catalog.newProduct')}</Link>
        </Button>
      </div>
      <Input
        value={q}
        onChange={(event) => {
          setQ(event.target.value);
          setPage(1);
        }}
        placeholder={t('admin.search')}
      />
      {!data ? (
        <p className="text-muted">{t('admin.catalog.loading')}</p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.catalog.product')}</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>{t('admin.catalog.price')}</TableHead>
                <TableHead>{t('admin.catalog.stock')}</TableHead>
                <TableHead>{t('admin.catalog.status')}</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {product.imageSrc ? (
                        <img src={product.imageSrc} alt="" className="h-10 w-10 rounded object-cover" />
                      ) : null}
                      <span>{locale === 'en' ? product.nameEn : product.nameFr}</span>
                    </div>
                  </TableCell>
                  <TableCell>{product.sku}</TableCell>
                  <TableCell>
                    <Price millimes={product.promoPriceMillimes ?? product.priceMillimes} className="text-sm" />
                  </TableCell>
                  <TableCell>{product.stockQuantity}</TableCell>
                  <TableCell>
                    {product.isArchived
                      ? t('admin.catalog.archived')
                      : product.isPublished
                        ? t('admin.catalog.published')
                        : t('admin.catalog.draft')}
                  </TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/admin/produits/${product.id}`}>{t('admin.catalog.edit')}</Link>
                    </Button>
                    {!product.isArchived ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          await archiveAdminProduct(product.id);
                          notify.success(t('admin.catalog.archivedOk'));
                          await productsQuery.refetch();
                        }}
                      >
                        {t('admin.catalog.archive')}
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
              {t('admin.catalog.prev')}
            </Button>
            <p className="text-muted text-sm">
              {page} / {data.totalPages}
            </p>
            <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((value) => value + 1)}>
              {t('admin.catalog.next')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
