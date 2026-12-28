import type { AdminCouponInput } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  createAdminPromotion,
  deleteAdminPromotion,
  fetchAdminPromotions,
} from '@/services/admin-commerce.service';
import { notify } from '@/utils/notify';

const empty: AdminCouponInput = {
  code: '',
  discountType: 'percent',
  discountValue: 10,
  minAmountMillimes: 0,
  isActive: true,
};

export function AdminPromotionsPage() {
  const { t } = useTranslation();
  const promotionsQuery = useQuery({ queryKey: ['admin-promotions'], queryFn: fetchAdminPromotions });
  const [form, setForm] = useState<AdminCouponInput>(empty);

  async function save() {
    try {
      await createAdminPromotion(form);
      notify.success(t('admin.catalog.saved'));
      setForm(empty);
      await promotionsQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.promotions')}</h1>
        <p className="text-muted mt-2 max-w-2xl text-sm">{t('admin.commerce.couponsHint')}</p>
      </div>

      <div className="grid gap-4 rounded-[12px] border bg-white p-5 md:grid-cols-3">
        <label className="text-navy space-y-2 text-sm">
          {t('admin.commerce.code')}
          <Input
            value={form.code}
            onChange={(event) => setForm({ ...form, code: event.target.value })}
            placeholder="BIENVENUE10"
            className="mt-2 tracking-normal normal-case"
          />
        </label>
        <label className="text-navy space-y-2 text-sm">
          {t('admin.commerce.discountType')}
          <Select
            value={form.discountType}
            onChange={(event) => setForm({ ...form, discountType: event.target.value as 'percent' | 'fixed' })}
            className="mt-2 tracking-normal normal-case"
          >
            <option value="percent">{t('admin.commerce.percentage')}</option>
            <option value="fixed">{t('admin.commerce.fixed')}</option>
          </Select>
        </label>
        <label className="text-navy space-y-2 text-sm">
          {form.discountType === 'percent' ? t('admin.commerce.percentage') : t('admin.commerce.discountValue')}
          <Input
            type="number"
            value={form.discountValue}
            onChange={(event) => setForm({ ...form, discountValue: Number(event.target.value) })}
            className="mt-2 tracking-normal normal-case"
          />
        </label>
        <button
          type="button"
          onClick={save}
          className="bg-orange hover:bg-orange-hover h-11 w-fit rounded-[10px] px-4 text-sm font-medium text-white"
        >
          {t('admin.commerce.createCoupon')}
        </button>
      </div>

      <div className="space-y-3">
        {(promotionsQuery.data ?? []).map((coupon) => (
          <div key={coupon.id} className="flex items-center justify-between rounded-[12px] border bg-white px-5 py-4">
            <div>
              <p className="text-navy font-medium">{coupon.code}</p>
              <p className="text-muted text-sm">
                {coupon.discountType === 'percent'
                  ? `-${coupon.discountValue} %`
                  : `-${(coupon.discountValue / 1000).toFixed(3)} DT`}
              </p>
            </div>
            <button
              type="button"
              className="border-navy text-navy rounded-[10px] border px-3 py-2 text-sm"
              onClick={async () => {
                await deleteAdminPromotion(coupon.id);
                notify.success(t('admin.catalog.saved'));
                await promotionsQuery.refetch();
              }}
            >
              {t('admin.catalog.delete')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
