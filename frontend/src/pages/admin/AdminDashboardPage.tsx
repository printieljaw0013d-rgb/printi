import type { DashboardRange } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchAdminDashboard } from '@/services/admin.service';

const RANGES: DashboardRange[] = ['today', '7d', '30d', 'year', 'custom'];
const COLORS = ['#FF7900', '#031D35', '#64748B', '#16A34A', '#DC2626', '#7C3AED'];

export function AdminDashboardPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const [range, setRange] = useState<DashboardRange>('30d');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const customReady = range !== 'custom' || Boolean(from && to);
  const dashboardQuery = useQuery({
    queryKey: ['admin-dashboard', range, from, to],
    queryFn: () => fetchAdminDashboard({ range, from: from || undefined, to: to || undefined }),
    enabled: customReady,
  });
  const data = dashboardQuery.data;

  if (dashboardQuery.isError) {
    return <p className="text-danger">{t('admin.error')}</p>;
  }

  if (!customReady || dashboardQuery.isLoading || !data) {
    return <p className="text-muted">{t('admin.loading')}</p>;
  }

  const kpis = [
    { label: t('admin.kpi.revenue'), value: <Price millimes={data.kpis.collectedRevenueMillimes} className="text-xl" /> },
    { label: t('admin.kpi.orders'), value: data.kpis.orderCount },
    { label: t('admin.kpi.pending'), value: data.kpis.pendingOrders },
    { label: t('admin.kpi.production'), value: data.kpis.productionOrders },
    { label: t('admin.kpi.delivered'), value: data.kpis.deliveredOrders },
    { label: t('admin.kpi.customers'), value: data.kpis.customerCount },
    { label: t('admin.kpi.average'), value: <Price millimes={data.kpis.averageCartMillimes} className="text-xl" /> },
    { label: t('admin.kpi.outOfStock'), value: data.kpis.outOfStockProducts },
    { label: t('admin.kpi.quotes'), value: data.kpis.quoteRequests },
  ];

  const statusData = data.ordersByStatus.map((entry) => ({
    ...entry,
    name: t(`account.status.${entry.name}`, { defaultValue: entry.name }),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.dashboard')}</h1>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((item) => (
            <Button key={item} variant={range === item ? 'primary' : 'outline'} onClick={() => setRange(item)}>
              {t(`admin.range.${item}`)}
            </Button>
          ))}
        </div>
      </div>
      {range === 'custom' ? (
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-navy text-sm">
            {t('admin.from')}
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </label>
          <label className="text-navy text-sm">
            {t('admin.to')}
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </label>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[12px] border bg-white p-4">
            <p className="text-muted text-sm">{kpi.label}</p>
            <div className="text-navy mt-2 text-2xl font-semibold">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-4 font-semibold">{t('admin.charts.revenue')}</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={data.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="revenueMillimes" stroke="#FF7900" />
                <Line type="monotone" dataKey="orders" stroke="#031D35" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-4 font-semibold">{t('admin.charts.status')}</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90}>
                  {statusData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-4 font-semibold">{t('admin.charts.categories')}</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.salesByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#FF7900" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-4 font-semibold">{t('admin.charts.governorates')}</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data.salesByGovernorate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#031D35" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-4 font-semibold">{t('admin.charts.products')}</h2>
        <div className="h-64">
          <ResponsiveContainer>
            <BarChart data={data.topProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#FF7900" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="overflow-x-auto rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.latestOrders')}</h2>
          {data.latestOrders.length === 0 ? (
            <p className="text-muted text-sm">{t('admin.empty')}</p>
          ) : (
            <table className="w-full text-left text-sm">
              <tbody>
                {data.latestOrders.map((order) => (
                  <tr key={order.reference} className="border-b last:border-0">
                    <td className="py-2">{order.reference}</td>
                    <td className="py-2">{order.customerName}</td>
                    <td className="py-2">{t(`account.status.${order.status}`, { defaultValue: order.status })}</td>
                    <td className="py-2 text-right">
                      <Price millimes={order.totalMillimes} className="text-sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <section className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.latestCustomers')}</h2>
          {data.latestCustomers.length === 0 ? (
            <p className="text-muted text-sm">{t('admin.empty')}</p>
          ) : (
            data.latestCustomers.map((customer) => (
              <p key={customer.email} className="border-b py-2 text-sm last:border-0">
                {customer.name} · {customer.email}
              </p>
            ))
          )}
        </section>
        <section className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.stockAlerts')}</h2>
          {data.stockAlerts.length === 0 ? (
            <p className="text-muted text-sm">{t('admin.empty')}</p>
          ) : (
            data.stockAlerts.map((product) => (
              <p key={product.slug} className="border-b py-2 text-sm last:border-0">
                {locale === 'en' ? product.nameEn : product.nameFr} · {product.stockQuantity}
              </p>
            ))
          )}
        </section>
        <section className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.latestQuotes')}</h2>
          {data.latestQuotes.length === 0 ? (
            <p className="text-muted text-sm">{t('admin.empty')}</p>
          ) : (
            data.latestQuotes.map((quote) => (
              <p key={quote.reference} className="border-b py-2 text-sm last:border-0">
                {quote.reference} · {quote.projectName}
              </p>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
