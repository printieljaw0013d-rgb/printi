import { ORDER_STATUSES } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  deleteAdminOrder,
  downloadAdminOrderPdf,
  fetchAdminOrder,
  updateAdminOrderNotes,
  updateAdminOrderPayment,
  updateAdminOrderStatus,
} from '@/services/admin-commerce.service';
import { notify } from '@/utils/notify';

export function AdminOrderDetailPage() {
  const { reference = '' } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const orderQuery = useQuery({
    queryKey: ['admin-order', reference],
    queryFn: () => fetchAdminOrder(reference),
    enabled: Boolean(reference),
  });
  const order = orderQuery.data;
  const [notes, setNotes] = useState<string | null>(null);

  if (!order) {
    return <p className="text-muted">{t('admin.commerce.loading')}</p>;
  }

  const currentNotes = notes ?? order.internalNotes ?? '';
  const whatsapp = `https://wa.me/${order.customer.phone.replace('+', '')}`;

  async function refresh() {
    await orderQuery.refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">{order.reference}</h1>
        <Button asChild variant="outline">
          <Link to="/admin/commandes">{t('admin.catalog.back')}</Link>
        </Button>
      </div>

      <section className="grid gap-4 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <div>
          <h2 className="text-navy font-semibold">{t('admin.commerce.customer')}</h2>
          <p>
            {order.customer.firstName} {order.customer.lastName}
          </p>
          <p>{order.customer.phone}</p>
          <p>{order.customer.email}</p>
        </div>
        <div>
          <h2 className="text-navy font-semibold">{t('admin.commerce.address')}</h2>
          <p>{order.customer.address}</p>
          <p>
            {order.customer.city ? `${order.customer.city} · ` : ''}
            {order.customer.governorateCode}
          </p>
          {order.customer.note ? <p>{order.customer.note}</p> : null}
        </div>
      </section>

      <section className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-3 font-semibold">{t('admin.nav.products')}</h2>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={`${item.slug}-${item.quantity}`} className="flex gap-3">
              {item.imageSrc ? <img src={item.imageSrc} alt="" className="h-14 w-14 rounded object-cover" /> : null}
              <div>
                <p className="font-medium">{locale === 'en' ? item.nameEn : item.nameFr}</p>
                <p className="text-muted text-sm">
                  {item.quantity} × <Price millimes={item.unitPriceMillimes} className="text-sm" />
                </p>
                {item.colorSlug ? <p className="text-sm">{item.colorSlug}</p> : null}
                {Object.entries(item.customizations ?? {}).map(([key, value]) => (
                  <p key={key} className="text-sm">
                    {key} : {value}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1 text-sm">
          <p>
            {t('cart.subtotal')} : <Price millimes={order.subtotalMillimes} />
          </p>
          <p>
            {t('cart.discount')} : <Price millimes={order.discountMillimes} />
          </p>
          <p>
            {t('admin.nav.shipping')} : <Price millimes={order.shippingMillimes} />
          </p>
          <p className="font-semibold">
            {t('cart.total')} : <Price millimes={order.totalMillimes} />
          </p>
        </div>
      </section>

      {order.files.length ? (
        <section className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.commerce.files')}</h2>
          <ul className="space-y-2">
            {order.files.map((file) => {
              const href = file.url.startsWith('http') ? file.url : `${import.meta.env.VITE_API_URL || ''}${file.url}`;
              return (
                <li key={file.url} className="space-y-2">
                  <a className="text-orange" href={href} target="_blank" rel="noreferrer">
                    {file.name}
                  </a>
                  <img src={href} alt={file.name} className="max-h-64 rounded-[12px] object-contain" />
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section className="grid gap-4 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          {t('admin.catalog.status')}
          <Select
            value={order.status}
            onChange={async (event) => {
              await updateAdminOrderStatus(order.reference, event.target.value);
              notify.success(t('admin.catalog.saved'));
              await refresh();
            }}
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`admin.commerce.status.${status}`)}
              </option>
            ))}
          </Select>
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <Button
            onClick={async () => {
              await updateAdminOrderPayment(order.reference, 'paid');
              notify.success(t('admin.catalog.saved'));
              await refresh();
            }}
          >
            {t('admin.commerce.markPaid')}
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await updateAdminOrderPayment(order.reference, 'refunded');
              notify.success(t('admin.catalog.saved'));
              await refresh();
            }}
          >
            {t('admin.commerce.refund')}
          </Button>
        </div>
      </section>

      <section className="space-y-3 rounded-[12px] border bg-white p-4">
        <h2 className="text-navy font-semibold">{t('admin.commerce.internalNotes')}</h2>
        <Textarea value={currentNotes} onChange={(event) => setNotes(event.target.value)} />
        <Button
          onClick={async () => {
            await updateAdminOrderNotes(order.reference, currentNotes);
            notify.success(t('admin.catalog.saved'));
            await refresh();
          }}
        >
          {t('admin.catalog.save')}
        </Button>
      </section>

      <section className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-3 font-semibold">{t('admin.commerce.history')}</h2>
        <ul className="space-y-2 text-sm">
          {order.history.map((entry) => (
            <li key={`${entry.status}-${entry.createdAt}`}>
              {t(`admin.commerce.status.${entry.status}`)} · {new Date(entry.createdAt).toLocaleString(locale === 'en' ? 'en-TN' : 'fr-TN')}
              {entry.note ? ` · ${entry.note}` : ''}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <a href={whatsapp} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </Button>
        <Button variant="outline" onClick={() => downloadAdminOrderPdf(order.reference, 'order')}>
          {t('admin.commerce.orderPdf')}
        </Button>
        <Button variant="outline" onClick={() => downloadAdminOrderPdf(order.reference, 'delivery')}>
          {t('admin.commerce.deliveryPdf')}
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            await updateAdminOrderStatus(order.reference, 'confirmed');
            notify.success(t('admin.catalog.saved'));
            await refresh();
          }}
        >
          {t('admin.commerce.confirm')}
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            await updateAdminOrderStatus(order.reference, 'cancelled');
            notify.success(t('admin.catalog.saved'));
            await refresh();
          }}
        >
          {t('admin.commerce.cancel')}
        </Button>
        <Button
          variant="outline"
          onClick={async () => {
            await updateAdminOrderStatus(order.reference, 'returned');
            notify.success(t('admin.catalog.saved'));
            await refresh();
          }}
        >
          {t('admin.commerce.return')}
        </Button>
        <Button
          variant="danger"
          onClick={async () => {
            if (!window.confirm(t('admin.commerce.deleteOrderConfirm'))) {
              return;
            }
            try {
              await deleteAdminOrder(order.reference);
              notify.success(t('admin.catalog.saved'));
              navigate('/admin/commandes');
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
