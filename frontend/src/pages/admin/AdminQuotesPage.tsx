import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminQuotes } from '@/services/admin-services.service';

export function AdminQuotesPage() {
  const { t } = useTranslation();
  const quotesQuery = useQuery({ queryKey: ['admin-quotes'], queryFn: fetchAdminQuotes });
  const quotes = quotesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.quotes')}</h1>
        <p className="text-muted mt-2 text-sm">{t('admin.services.quotesHint')}</p>
      </div>
      {!quotesQuery.data ? (
        <p className="text-muted">{t('admin.commerce.loading')}</p>
      ) : quotes.length === 0 ? (
        <p className="text-muted">{t('admin.services.noQuotes')}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.commerce.customer')}</TableHead>
              <TableHead>{t('admin.services.note')}</TableHead>
              <TableHead>{t('admin.catalog.status')}</TableHead>
              <TableHead>{t('admin.commerce.date')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotes.map((quote) => (
              <TableRow key={quote.reference}>
                <TableCell>
                  <Link className="text-orange font-medium" to={`/admin/devis/${quote.reference}`}>
                    {quote.customerName}
                  </Link>
                </TableCell>
                <TableCell>{quote.description}</TableCell>
                <TableCell>{t(`admin.services.quoteStatus.${quote.status}`)}</TableCell>
                <TableCell>{new Date(quote.createdAt).toLocaleDateString('fr-TN')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
