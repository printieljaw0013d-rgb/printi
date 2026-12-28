import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  convertAdminQuote,
  downloadAdminQuotePdf,
  fetchAdminQuote,
  updateAdminQuote,
} from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

const STATUSES = ['new', 'in_review', 'quote_sent', 'accepted', 'rejected', 'converted'] as const;

export function AdminQuoteDetailPage() {
  const { reference = '' } = useParams();
  const { t } = useTranslation();
  const quoteQuery = useQuery({
    queryKey: ['admin-quote', reference],
    queryFn: () => fetchAdminQuote(reference),
    enabled: Boolean(reference),
  });
  const quote = quoteQuery.data;
  const [priceDt, setPriceDt] = useState<string | null>(null);
  const [delay, setDelay] = useState<string | null>(null);
  const [comment, setComment] = useState<string | null>(null);

  if (!quote) {
    return <p className="text-muted">{t('admin.commerce.loading')}</p>;
  }

  const currentPrice = priceDt ?? (quote.offer?.priceMillimes != null ? (quote.offer.priceMillimes / 1000).toFixed(3) : '');
  const currentDelay = delay ?? String(quote.offer?.delayDays ?? '');
  const currentComment = comment ?? quote.offer?.adminComment ?? '';

  async function save() {
    try {
      await updateAdminQuote(reference, {
        priceMillimes: currentPrice ? Math.round(Number(currentPrice.replace(',', '.')) * 1000) : undefined,
        delayDays: currentDelay ? Number(currentDelay) : undefined,
        adminComment: currentComment,
        status: 'quote_sent',
      });
      notify.success(t('admin.catalog.saved'));
      await quoteQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{quote.reference}</h1>
        <Button asChild variant="outline">
          <Link to="/admin/devis">{t('admin.catalog.back')}</Link>
        </Button>
      </div>
      <div className="grid gap-4 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <p>
          <span className="text-muted">{t('admin.commerce.customer')} : </span>
          {quote.firstName} {quote.lastName}
        </p>
        <p>
          <span className="text-muted">{t('admin.commerce.phone')} : </span>
          {quote.phone}
        </p>
        <p className="md:col-span-2">{quote.projectName}</p>
        <p className="text-muted md:col-span-2">{quote.description}</p>
        {quote.budgetMillimes != null ? <Price millimes={quote.budgetMillimes} /> : null}
      </div>
      <div className="grid gap-3 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <Select
          value={quote.status}
          onChange={async (event) => {
            await updateAdminQuote(reference, { status: event.target.value as (typeof STATUSES)[number] });
            await quoteQuery.refetch();
          }}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`admin.services.quoteStatus.${status}`)}
            </option>
          ))}
        </Select>
        <Input value={currentPrice} onChange={(event) => setPriceDt(event.target.value)} placeholder={t('admin.catalog.priceDt')} />
        <Input value={currentDelay} onChange={(event) => setDelay(event.target.value)} placeholder={t('admin.commerce.days')} />
        <Textarea className="md:col-span-2" value={currentComment} onChange={(event) => setComment(event.target.value)} />
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <Button onClick={save}>{t('admin.services.sendQuote')}</Button>
          <Button variant="outline" onClick={() => downloadAdminQuotePdf(reference)}>
            {t('admin.services.quotePdf')}
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                const result = await convertAdminQuote(reference);
                notify.success(`${t('admin.services.converted')} ${result.orderReference}`);
                await quoteQuery.refetch();
              } catch {
                notify.error(t('admin.catalog.saveError'));
              }
            }}
          >
            {t('admin.services.convert')}
          </Button>
        </div>
      </div>
      {quote.files.length ? (
        <ul className="space-y-2">
          {quote.files.map((file) => (
            <li key={file.id}>
              <a className="text-orange" href={`/api/v1/admin/quotes/${reference}/files/${file.id}`}>
                {file.originalName}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
