import { ORDER_STATUSES } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Select } from '@/components/ui/select';
import { deleteAdminOrder, fetchAdminOrder, fetchAdminOrders, updateAdminOrderStatus } from '@/services/admin-commerce.service';
import { cn } from '@/utils/cn';
import { notify } from '@/utils/notify';

export function AdminOrdersPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-TN' : 'fr-TN';
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const ordersQuery = useQuery({
    queryKey: ['admin-orders', status],
    queryFn: () => fetchAdminOrders({ status: status || undefined, page: 1, limit: 100 }),
  });
  const detailQuery = useQuery({
    queryKey: ['admin-order', selected],
    queryFn: () => fetchAdminOrder(selected!),
    enabled: Boolean(selected),
  });
  const data = ordersQuery.data;
  const counts = data?.statusCounts ?? {};
  const totalCount = Object.values(counts).reduce((sum, value) => sum + value, 0);
  const order = detailQuery.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.orders')}</h1>
          <p className="text-muted mt-2 text-sm">{t('admin.commerce.ordersHint')}</p>
        </div>
        <button
          type="button"
          className="border-navy text-navy h-10 rounded-[10px] border bg-white px-4 text-sm"
          onClick={() => ordersQuery.refetch()}
        >
          {t('admin.commerce.refresh')}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStatus('')}
          className={cn(
            'rounded-[10px] px-3 py-2 text-sm',
            status === '' ? 'bg-orange text-white' : 'text-navy border bg-white',
          )}
        >
          {t('admin.commerce.allOrders')} ({totalCount})
        </button>
        {ORDER_STATUSES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setStatus(item)}
            className={cn(
              'rounded-[10px] px-3 py-2 text-sm',
              status === item ? 'bg-orange text-white' : 'text-navy border bg-white',
            )}
          >
            {t(`admin.commerce.status.${item}`)} ({counts[item] ?? 0})
          </button>
        ))}
      </div>

      {!data ? (
        <p className="text-muted">{t('admin.commerce.loading')}</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="overflow-x-auto rounded-[12px] border bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-muted text-xs uppercase">
                <tr className="border-b">
                  <th className="px-4 py-3 font-medium">{t('admin.nav.orders')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.commerce.customer')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.commerce.date')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.commerce.amount')}</th>
                  <th className="px-4 py-3 font-medium">{t('admin.catalog.status')}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr
                    key={item.reference}
                    className={cn(
                      'cursor-pointer border-b last:border-0',
                      selected === item.reference ? 'bg-surface' : 'hover:bg-surface',
                    )}
                    onClick={() => setSelected(item.reference)}
                  >
                    <td className="px-4 py-3 font-medium">{item.reference}</td>
                    <td className="px-4 py-3">
                      <p>{item.customerName}</p>
                      <p className="text-muted text-xs">{item.email || item.phone}</p>
                    </td>
                    <td className="text-muted px-4 py-3">{new Date(item.createdAt).toLocaleDateString(locale)}</td>
                    <td className="px-4 py-3">
                      <Price millimes={item.totalMillimes} className="text-sm" />
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-surface text-navy inline-flex rounded-full px-2 py-1 text-xs">
                        {t(`admin.commerce.status.${item.status}`)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="rounded-[12px] border bg-white p-5">
            {!selected ? (
              <p className="text-muted text-sm">{t('admin.commerce.selectOrder')}</p>
            ) : !order ? (
              <p className="text-muted text-sm">{t('admin.commerce.loading')}</p>
            ) : (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-medium">{order.reference}</p>
                  <p>
                    {order.customer.firstName} {order.customer.lastName}
                  </p>
                  <p className="text-muted">{order.customer.email || order.customer.phone}</p>
                  <p className="text-muted">{order.customer.phone}</p>
                </div>
                <div>
                  <p>{order.customer.address}</p>
                  <p>
                    {order.customer.city ? `${order.customer.city} · ` : ''}
                    {order.customer.governorateCode}
                  </p>
                </div>
                <div className="space-y-2">
                  {order.items.map((item) => (
                    <p key={`${item.slug}-${item.quantity}`}>
                      {item.quantity} × {i18n.language === 'en' ? item.nameEn : item.nameFr}
                    </p>
                  ))}
                </div>
                <p className="font-medium">
                  <Price millimes={order.totalMillimes} className="text-sm" />
                </p>
                <Select
                  value={order.status}
                  onChange={async (event) => {
                    await updateAdminOrderStatus(order.reference, event.target.value);
                    notify.success(t('admin.catalog.saved'));
                    await Promise.all([detailQuery.refetch(), ordersQuery.refetch()]);
                  }}
                >
                  {ORDER_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {t(`admin.commerce.status.${item}`)}
                    </option>
                  ))}
                </Select>
                <Link className="text-orange inline-block underline" to={`/admin/commandes/${order.reference}`}>
                  {t('admin.catalog.edit')}
                </Link>
                <button
                  type="button"
                  className="text-danger block text-sm"
                  onClick={async () => {
                    if (!window.confirm(t('admin.commerce.deleteOrderConfirm'))) {
                      return;
                    }
                    try {
                      await deleteAdminOrder(order.reference);
                      notify.success(t('admin.catalog.saved'));
                      setSelected(null);
                      await ordersQuery.refetch();
                    } catch {
                      notify.error(t('admin.catalog.saveError'));
                    }
                  }}
                >
                  {t('admin.catalog.delete')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
