import { ORDER_STATUSES } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminOrders } from '@/services/admin-commerce.service';

export function AdminOrdersPage() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [page, setPage] = useState(1);
  const ordersQuery = useQuery({
    queryKey: ['admin-orders', q, status, paymentStatus, page],
    queryFn: () =>
      fetchAdminOrders({
        q: q || undefined,
        status: status || undefined,
        paymentStatus: paymentStatus || undefined,
        page,
      }),
  });
  const data = ordersQuery.data;

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.orders')}</h1>
      <div className="grid gap-3 md:grid-cols-3">
        <Input
          value={q}
          onChange={(event) => {
            setQ(event.target.value);
            setPage(1);
          }}
          placeholder={t('admin.search')}
        />
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">{t('admin.commerce.allStatuses')}</option>
          {ORDER_STATUSES.map((item) => (
            <option key={item} value={item}>
              {t(`admin.commerce.status.${item}`)}
            </option>
          ))}
        </Select>
        <Select
          value={paymentStatus}
          onChange={(event) => {
            setPaymentStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="">{t('admin.commerce.allPayments')}</option>
          {(['unpaid', 'paid', 'refunded'] as const).map((item) => (
            <option key={item} value={item}>
              {t(`admin.commerce.payment.${item}`)}
            </option>
          ))}
        </Select>
      </div>
      {!data ? (
        <p className="text-muted">{t('admin.commerce.loading')}</p>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.commerce.reference')}</TableHead>
                <TableHead>{t('admin.commerce.customer')}</TableHead>
                <TableHead>{t('admin.commerce.phone')}</TableHead>
                <TableHead>{t('admin.commerce.governorate')}</TableHead>
                <TableHead>{t('admin.commerce.amount')}</TableHead>
                <TableHead>{t('admin.catalog.status')}</TableHead>
                <TableHead>{t('admin.commerce.paymentStatus')}</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((order) => (
                <TableRow key={order.reference}>
                  <TableCell>{order.reference}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{order.phone}</TableCell>
                  <TableCell>{order.governorateCode}</TableCell>
                  <TableCell>
                    <Price millimes={order.totalMillimes} className="text-sm" />
                  </TableCell>
                  <TableCell>{t(`admin.commerce.status.${order.status}`)}</TableCell>
                  <TableCell>{t(`admin.commerce.payment.${order.paymentStatus}`)}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/admin/commandes/${order.reference}`}>{t('admin.catalog.edit')}</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
              {t('admin.catalog.prev')}
            </Button>
            <p className="text-muted text-sm">
              {page} / {data.totalPages}
            </p>
            <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((value) => value + 1)}>
              {t('admin.catalog.next')}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
