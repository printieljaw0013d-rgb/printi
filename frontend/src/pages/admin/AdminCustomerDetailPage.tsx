import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { fetchAdminCustomer } from '@/services/admin-commerce.service';

export function AdminCustomerDetailPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation();
  const customerQuery = useQuery({
    queryKey: ['admin-customer', id],
    queryFn: () => fetchAdminCustomer(decodeURIComponent(id)),
    enabled: Boolean(id),
  });
  const customer = customerQuery.data;

  if (!customer) {
    return <p className="text-muted">{t('admin.commerce.loading')}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{customer.name}</h1>
        <Button asChild variant="outline">
          <Link to="/admin/clients">{t('admin.catalog.back')}</Link>
        </Button>
      </div>
      <section className="rounded-[12px] border bg-white p-4">
        <p>{customer.phone}</p>
        <p>{customer.email}</p>
        <p>
          {t('admin.commerce.orderCount')} : {customer.orderCount}
        </p>
        <p>
          {t('admin.commerce.spent')} : <Price millimes={customer.spentMillimes} />
        </p>
      </section>
      <section className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-3 font-semibold">{t('admin.commerce.address')}</h2>
        {customer.addresses.map((address) => (
          <p key={`${address.address}-${address.city ?? ''}`}>
            {address.address}
            {address.city ? `, ${address.city}` : ''} · {address.governorateCode}
          </p>
        ))}
      </section>
      <section className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-3 font-semibold">{t('admin.nav.orders')}</h2>
        <ul className="space-y-2">
          {customer.orders.map((order) => (
            <li key={order.reference}>
              <Link className="text-orange" to={`/admin/commandes/${order.reference}`}>
                {order.reference}
              </Link>{' '}
              · <Price millimes={order.totalMillimes} className="text-sm" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
