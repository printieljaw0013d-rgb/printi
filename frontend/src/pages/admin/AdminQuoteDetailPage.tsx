import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import {
  convertAdminQuote,
  deleteAdminQuote,
  fetchAdminQuote,
  fetchAdminQuoteFile,
  updateAdminQuote,
} from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

const STATUSES = ['new', 'in_review', 'quote_sent', 'accepted', 'rejected', 'converted'] as const;

export function AdminQuoteDetailPage() {
  const { reference = '' } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const quoteQuery = useQuery({
    queryKey: ['admin-quote', reference],
    queryFn: () => fetchAdminQuote(reference),
    enabled: Boolean(reference),
  });
  const quote = quoteQuery.data;
  const photoQuery = useQuery({
    queryKey: ['admin-quote-file', quote?.reference, quote?.files[0]?.id],
    queryFn: () => fetchAdminQuoteFile(quote!.reference, quote!.files[0]!.id),
    enabled: Boolean(quote?.files[0]),
  });
  const photoUrl = photoQuery.data ?? '';

  if (!quote) {
    return <p className="text-muted">{t('admin.commerce.loading')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.quotes')}</h1>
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
        <p>
          <span className="text-muted">{t('auth.email')} : </span>
          {quote.email}
        </p>
        <p>
          <span className="text-muted">{t('checkout.governorate')} : </span>
          {quote.governorateCode}
        </p>
        <p>
          <span className="text-muted">{t('checkout.city')} : </span>
          {quote.city || '—'}
        </p>
        <p className="md:col-span-2">
          <span className="text-muted">{t('checkout.address')} : </span>
          {quote.address || '—'}
        </p>
        <p className="md:col-span-2">
          <span className="text-muted">{t('custom.note')} : </span>
          {quote.description}
        </p>
        {quote.offer?.priceMillimes != null ? (
          <div>
            <p className="text-muted text-sm">{t('custom.price')}</p>
            <Price millimes={quote.offer.priceMillimes} className="text-navy text-xl font-semibold" />
          </div>
        ) : null}
      </div>
      {quote.files[0] ? (
        <div className="rounded-[12px] border bg-white p-4">
          <p className="text-navy mb-3 font-medium">{t('custom.photo')}</p>
          {photoUrl ? (
            <img src={photoUrl} alt={t('custom.photo')} className="max-h-80 rounded-[12px] object-contain" />
          ) : (
            <p className="text-muted text-sm">{photoQuery.isLoading ? t('admin.commerce.loading') : t('custom.photoMissing')}</p>
          )}
        </div>
      ) : null}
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
        <Button
          variant="danger"
          onClick={async () => {
            if (!window.confirm(t('admin.services.deleteQuoteConfirm'))) {
              return;
            }
            try {
              await deleteAdminQuote(reference);
              notify.success(t('admin.catalog.saved'));
              navigate('/admin/devis');
            } catch {
              notify.error(t('admin.catalog.saveError'));
            }
          }}
        >
          {t('admin.catalog.delete')}
        </Button>
      </div>
    </div>
  );
}
