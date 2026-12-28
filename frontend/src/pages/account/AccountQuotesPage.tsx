import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { fetchAccountQuotes } from '@/services/quotes.service';

export function AccountQuotesPage() {
  const { t } = useTranslation();
  const quotesQuery = useQuery({ queryKey: ['account-quotes'], queryFn: fetchAccountQuotes });
  const quotes = quotesQuery.data ?? [];

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t('account.quotes')}</h1>
      {quotesQuery.isLoading ? (
        <p className="text-muted mt-4">{t('custom.loading')}</p>
      ) : quotes.length === 0 ? (
        <p className="text-muted mt-4">{t('account.noQuotes')}</p>
      ) : (
        <div className="mt-6 space-y-3">
          {quotes.map((quote) => (
            <Link
              key={quote.reference}
              to={`/compte/devis/${quote.reference}`}
              className="border-border block rounded-[12px] border p-4"
            >
              <p className="text-navy font-medium">{quote.projectName}</p>
              <p className="text-muted text-sm">
                {quote.reference} · {t(`custom.status.${quote.status}`)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
