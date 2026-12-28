import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { acceptAccountQuote, fetchAccountQuote, rejectAccountQuote } from '@/services/quotes.service';
import { notify } from '@/utils/notify';

export function AccountQuoteDetailPage() {
  const { reference } = useParams();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const quoteQuery = useQuery({
    queryKey: ['account-quote', reference],
    queryFn: () => fetchAccountQuote(reference ?? ''),
    enabled: Boolean(reference),
  });
  const quote = quoteQuery.data;
  const acceptMutation = useMutation({
    mutationFn: () => acceptAccountQuote(reference ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-quote', reference] });
      notify.success(t('custom.accepted'));
    },
  });
  const rejectMutation = useMutation({
    mutationFn: () => rejectAccountQuote(reference ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-quote', reference] });
      notify.success(t('custom.rejected'));
    },
  });

  if (!quote) {
    return <p className="text-muted">{t('custom.loading')}</p>;
  }

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{quote.projectName}</h1>
      <p className="text-muted mt-2">
        {quote.reference} · {t(`custom.status.${quote.status}`)}
      </p>
      <div className="border-border mt-6 space-y-2 rounded-[12px] border p-5 text-sm">
        <p>{quote.description}</p>
        {quote.dimensions ? <p>{quote.dimensions}</p> : null}
        <p>
          {quote.materialSlug} · {quote.colorSlug} · {quote.quantity}
        </p>
        {quote.files.map((file) => (
          <p key={file.id}>{file.originalName}</p>
        ))}
        {quote.offer?.priceMillimes != null ? <Price millimes={quote.offer.priceMillimes} /> : null}
        {quote.offer?.delayDays != null ? (
          <p>
            {t('custom.delay')} : {quote.offer.delayDays} {t('custom.days')}
          </p>
        ) : null}
        {quote.offer?.adminComment ? <p>{quote.offer.adminComment}</p> : null}
      </div>
      {quote.status === 'quote_sent' ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={() => acceptMutation.mutate()}>{t('custom.accept')}</Button>
          <Button variant="outline" onClick={() => rejectMutation.mutate()}>
            {t('custom.reject')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
