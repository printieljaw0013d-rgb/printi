import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminProducts } from '@/services/admin-catalog.service';

export function AdminCustomizationsPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const productsQuery = useQuery({
    queryKey: ['admin-products-custom'],
    queryFn: () => fetchAdminProducts({ page: 1, limit: 48 }),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.customizations')}</h1>
      <p className="text-muted">{t('admin.catalog.customHint')}</p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.catalog.product')}</TableHead>
            <TableHead>{t('admin.catalog.fields')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(productsQuery.data?.items ?? [])
            .filter((product) => !product.isArchived)
            .map((product) => (
              <TableRow key={product.id}>
                <TableCell>{locale === 'en' ? product.nameEn : product.nameFr}</TableCell>
                <TableCell>{product.customizationFields.length}</TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/admin/produits/${product.id}`}>{t('admin.catalog.edit')}</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
