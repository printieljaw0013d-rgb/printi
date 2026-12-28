import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminStocks, updateAdminStock } from '@/services/admin-catalog.service';
import { notify } from '@/utils/notify';

export function AdminStocksPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const stocksQuery = useQuery({ queryKey: ['admin-stocks'], queryFn: fetchAdminStocks });
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.stocks')}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.catalog.product')}</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>{t('admin.catalog.stock')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(stocksQuery.data ?? []).map((row) => (
            <TableRow key={row.id}>
              <TableCell>{locale === 'en' ? row.nameEn : row.nameFr}</TableCell>
              <TableCell>{row.sku}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  className="max-w-28"
                  value={drafts[row.id] ?? String(row.stockQuantity)}
                  onChange={(event) => setDrafts((current) => ({ ...current, [row.id]: event.target.value }))}
                />
                {row.stockQuantity <= row.lowStockThreshold ? (
                  <p className="text-danger mt-1 text-xs">{t('admin.catalog.lowStock')}</p>
                ) : null}
              </TableCell>
              <TableCell>
                <Button
                  size="sm"
                  onClick={async () => {
                    await updateAdminStock(row.id, Number(drafts[row.id] ?? row.stockQuantity));
                    notify.success(t('admin.catalog.saved'));
                    await stocksQuery.refetch();
                  }}
                >
                  {t('admin.catalog.save')}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
