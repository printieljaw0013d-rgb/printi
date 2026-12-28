import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { fetchQuote, quoteFileUrl } from '@/services/quotes.service';

export function QuoteTrackingPage() {
  const { reference } = useParams();
  const { t } = useTranslation();
  const quoteQuery = useQuery({
    queryKey: ['quote', reference],
    queryFn: () => fetchQuote(reference ?? ''),
    enabled: Boolean(reference),
  });
  const quote = quoteQuery.data;

  if (!quote) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-muted">{quoteQuery.isLoading ? t('custom.loading') : t('custom.missing')}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-navy text-3xl font-semibold">{t('custom.received')}</h1>
      <p className="text-muted mt-2">
        {t('custom.reference')} : {quote.reference}
      </p>
      <p className="mt-2 text-sm">{t(`custom.status.${quote.status}`)}</p>
      <div className="border-border mt-6 space-y-2 rounded-[12px] border p-5">
        <p className="text-navy font-medium">
          {quote.firstName} {quote.lastName}
        </p>
        <p className="text-muted text-sm">{quote.description}</p>
        {quote.files[0] ? (
          <img
            src={quoteFileUrl(quote.reference, quote.files[0].id)}
            alt={t('custom.photo')}
            className="max-h-72 rounded-[12px] object-contain"
          />
        ) : null}
        {quote.offer?.priceMillimes != null ? <Price millimes={quote.offer.priceMillimes} /> : null}
        {quote.offer?.adminComment ? <p className="text-sm">{quote.offer.adminComment}</p> : null}
      </div>
      <Button asChild className="mt-6">
        <Link to="/">{t('nav.home')}</Link>
      </Button>
    </main>
  );
}
