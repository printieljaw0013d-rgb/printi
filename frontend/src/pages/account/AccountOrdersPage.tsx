import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { fetchAccountOrders } from '@/services/account.service';

export function AccountOrdersPage() {
  const { t } = useTranslation();
  const ordersQuery = useQuery({ queryKey: ['account-orders'], queryFn: fetchAccountOrders });
  const orders = ordersQuery.data ?? [];

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t('account.orders')}</h1>
      {orders.length === 0 ? (
        <p className="text-muted mt-4">{t('account.noOrders')}</p>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.reference}
              to={`/compte/commandes/${order.reference}`}
              className="border-border flex items-center justify-between rounded-[12px] border p-4"
            >
              <div>
                <p className="text-navy font-medium">{order.reference}</p>
                <p className="text-muted text-sm">{t(`account.status.${order.status}`)}</p>
              </div>
              <Price millimes={order.totalMillimes} className="text-base" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
