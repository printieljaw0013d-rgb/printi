import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { fetchAccountOrder } from '@/services/account.service';

export function AccountOrderDetailPage() {
  const { reference } = useParams();
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const orderQuery = useQuery({
    queryKey: ['account-order', reference],
    queryFn: () => fetchAccountOrder(reference ?? ''),
    enabled: Boolean(reference),
  });
  const order = orderQuery.data;

  if (!order) {
    return <p className="text-muted">{t('checkout.loading')}</p>;
  }

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{order.reference}</h1>
      <p className="text-muted mt-2">{t(`account.status.${order.status}`)}</p>
      <div className="border-border mt-6 space-y-3 rounded-[12px] border p-5">
        <h2 className="text-navy font-semibold">{t('account.tracking')}</h2>
        {order.history.map((event) => (
          <p key={`${event.status}-${event.createdAt}`} className="text-sm">
            {t(`account.status.${event.status}`)} · {new Date(event.createdAt).toLocaleString('fr-TN')}
          </p>
        ))}
      </div>
      <div className="border-border mt-4 space-y-3 rounded-[12px] border p-5">
        {order.items.map((item) => (
          <div key={`${item.slug}-${item.quantity}`} className="flex justify-between text-sm">
            <span>
              {locale === 'en' ? item.nameEn : item.nameFr} × {item.quantity}
            </span>
            <Price millimes={item.lineTotalMillimes} className="text-sm" />
          </div>
        ))}
        <div className="flex justify-between font-semibold">
          <span>{t('cart.total')}</span>
          <Price millimes={order.totalMillimes} />
        </div>
      </div>
      {order.status === 'delivered' ? (
        <Button asChild className="mt-4">
          <Link to="/compte/avis">{t('account.leaveReview')}</Link>
        </Button>
      ) : null}
    </div>
  );
}
