import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminQuotes } from '@/services/admin-services.service';

export function AdminQuotesPage() {
  const { t } = useTranslation();
  const quotesQuery = useQuery({ queryKey: ['admin-quotes'], queryFn: fetchAdminQuotes });

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.quotes')}</h1>
      {!quotesQuery.data ? (
        <p className="text-muted">{t('admin.commerce.loading')}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.commerce.reference')}</TableHead>
              <TableHead>{t('admin.commerce.customer')}</TableHead>
              <TableHead>{t('admin.services.project')}</TableHead>
              <TableHead>{t('admin.catalog.status')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotesQuery.data.map((quote) => (
              <TableRow key={quote.reference}>
                <TableCell>
                  <Link className="text-orange font-medium" to={`/admin/devis/${quote.reference}`}>
                    {quote.reference}
                  </Link>
                </TableCell>
                <TableCell>{quote.customerName}</TableCell>
                <TableCell>{quote.projectName}</TableCell>
                <TableCell>{t(`admin.services.quoteStatus.${quote.status}`)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
