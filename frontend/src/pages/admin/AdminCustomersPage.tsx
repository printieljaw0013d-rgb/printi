import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { downloadAdminCustomersCsv, fetchAdminCustomers } from '@/services/admin-commerce.service';

export function AdminCustomersPage() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const customersQuery = useQuery({
    queryKey: ['admin-customers', q],
    queryFn: () => fetchAdminCustomers(q || undefined),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.customers')}</h1>
        <Button variant="outline" onClick={() => downloadAdminCustomersCsv()}>
          {t('admin.commerce.exportCsv')}
        </Button>
      </div>
      <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder={t('admin.search')} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.commerce.customer')}</TableHead>
            <TableHead>{t('admin.commerce.phone')}</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>{t('admin.commerce.orderCount')}</TableHead>
            <TableHead>{t('admin.commerce.spent')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(customersQuery.data ?? []).map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>{customer.name}</TableCell>
              <TableCell>{customer.phone}</TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell>{customer.orderCount}</TableCell>
              <TableCell>
                <Price millimes={customer.spentMillimes} className="text-sm" />
              </TableCell>
              <TableCell className="text-right">
                <Button asChild variant="outline" size="sm">
                  <Link to={`/admin/clients/${encodeURIComponent(customer.id)}`}>{t('admin.catalog.edit')}</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
