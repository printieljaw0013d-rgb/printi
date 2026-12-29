import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { fetchOrder } from '@/services/commerce.service';

export function OrderConfirmationPage() {
  const { reference } = useParams();
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const orderQuery = useQuery({
    queryKey: ['order', reference],
    queryFn: () => fetchOrder(reference ?? ''),
    enabled: Boolean(reference),
  });
  const order = orderQuery.data;

  if (orderQuery.isLoading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-muted">{t('checkout.loading')}</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-navy text-3xl font-semibold">{t('checkout.missing')}</h1>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-navy text-3xl font-semibold">{t('checkout.confirmed')}</h1>
      <p className="text-muted mt-2">
        {t('checkout.reference')} : {order.reference}
      </p>
      <p className="mt-2 text-sm">{t('checkout.cod')}</p>
      <div className="border-border mt-6 space-y-3 rounded-[12px] border p-5">
        <p className="text-navy font-medium">
          {order.customer.firstName} {order.customer.lastName}
        </p>
        <p className="text-muted text-sm">{order.customer.phone}</p>
        <p className="text-muted text-sm">
          {order.customer.address}
          {order.customer.city ? `, ${order.customer.city}` : ''}
        </p>
        {order.customer.note ? <p className="text-muted text-sm">{order.customer.note}</p> : null}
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
      <Button asChild className="mt-6">
        <Link to="/boutique">{t('home.discover')}</Link>
      </Button>
    </main>
  );
}
