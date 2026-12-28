import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchAdminSettings, updateAdminSettings } from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

export function AdminSettingsPage() {
  const { t } = useTranslation();
  const settingsQuery = useQuery({ queryKey: ['admin-settings'], queryFn: fetchAdminSettings });
  const settings = settingsQuery.data;
  const [draft, setDraft] = useState<typeof settings | null>(null);
  const current = draft ?? settings;

  if (!current) {
    return <p className="text-muted">{t('admin.commerce.loading')}</p>;
  }

  return (
    <div className="max-w-xl space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.settings')}</h1>
      <FormField id="shopName" label={t('admin.settings.shopName')}>
        <Input id="shopName" value={current.shopName} onChange={(event) => setDraft({ ...current, shopName: event.target.value })} />
      </FormField>
      <FormField id="contactEmail" label={t('admin.settings.contactEmail')}>
        <Input id="contactEmail" value={current.contactEmail} onChange={(event) => setDraft({ ...current, contactEmail: event.target.value })} />
      </FormField>
      <FormField id="contactPhone" label={t('admin.settings.contactPhone')}>
        <Input id="contactPhone" value={current.contactPhone} onChange={(event) => setDraft({ ...current, contactPhone: event.target.value })} />
      </FormField>
      <FormField id="whatsapp" label={t('admin.settings.whatsapp')}>
        <Input id="whatsapp" value={current.whatsapp} onChange={(event) => setDraft({ ...current, whatsapp: event.target.value })} />
      </FormField>
      <FormField id="customPrintPrice" label={t('admin.settings.customPrintPrice')} hint={t('admin.settings.customPrintPriceHint')}>
        <Input
          id="customPrintPrice"
          type="number"
          min={0}
          step="0.001"
          value={(current.customPrintPriceMillimes / 1000).toFixed(3)}
          onChange={(event) =>
            setDraft({
              ...current,
              customPrintPriceMillimes: Math.round(Number(event.target.value.replace(',', '.')) * 1000),
            })
          }
        />
      </FormField>
      <Button
        onClick={async () => {
          try {
            await updateAdminSettings(current);
            notify.success(t('admin.catalog.saved'));
            await settingsQuery.refetch();
            setDraft(null);
          } catch {
            notify.error(t('admin.catalog.saveError'));
          }
        }}
      >
        {t('admin.catalog.save')}
      </Button>
    </div>
  );
}
