import type { AdminCouponInput } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { createAdminPromotion, fetchAdminPromotions, updateAdminPromotion } from '@/services/admin-commerce.service';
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [minDt, setMinDt] = useState('0');

  async function save() {
    const payload = { ...form, minAmountMillimes: Math.round(Number(minDt.replace(',', '.')) * 1000) };
    try {
      if (editingId) {
        await updateAdminPromotion(editingId, payload);
      } else {
        await createAdminPromotion(payload);
      }
      notify.success(t('admin.catalog.saved'));
      setForm(empty);
      setMinDt('0');
      setEditingId(null);
      await promotionsQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.promotions')}</h1>
      <div className="grid gap-4 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <FormField id="code" label={t('admin.commerce.code')}>
          <Input id="code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} />
        </FormField>
        <FormField id="type" label={t('admin.commerce.discountType')}>
          <Select
            id="type"
            value={form.discountType}
            onChange={(event) => setForm({ ...form, discountType: event.target.value as 'percent' | 'fixed' })}
          >
            <option value="percent">{t('admin.commerce.percent')}</option>
            <option value="fixed">{t('admin.commerce.fixed')}</option>
          </Select>
        </FormField>
        <FormField id="value" label={t('admin.commerce.discountValue')}>
          <Input
            id="value"
            type="number"
            value={form.discountValue}
            onChange={(event) => setForm({ ...form, discountValue: Number(event.target.value) })}
          />
        </FormField>
        <FormField id="min" label={t('admin.commerce.minAmount')}>
          <Input id="min" value={minDt} onChange={(event) => setMinDt(event.target.value)} />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={form.isActive ?? true}
            onCheckedChange={(checked) => setForm({ ...form, isActive: checked === true })}
          />
          {t('admin.commerce.active')}
        </label>
        <Button onClick={save}>{t('admin.catalog.save')}</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.commerce.code')}</TableHead>
            <TableHead>{t('admin.commerce.discountValue')}</TableHead>
            <TableHead>{t('admin.catalog.status')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(promotionsQuery.data ?? []).map((coupon) => (
            <TableRow key={coupon.id}>
              <TableCell>{coupon.code}</TableCell>
              <TableCell>
                {coupon.discountType === 'percent' ? `${coupon.discountValue} %` : `${(coupon.discountValue / 1000).toFixed(3)} DT`}
              </TableCell>
              <TableCell>{coupon.isActive ? t('admin.commerce.active') : t('admin.commerce.inactive')}</TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingId(coupon.id);
                    setForm({
                      code: coupon.code,
                      discountType: coupon.discountType,
                      discountValue: coupon.discountValue,
                      minAmountMillimes: coupon.minAmountMillimes,
                      isActive: coupon.isActive,
                    });
                    setMinDt((coupon.minAmountMillimes / 1000).toFixed(3));
                  }}
                >
                  {t('admin.catalog.edit')}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
