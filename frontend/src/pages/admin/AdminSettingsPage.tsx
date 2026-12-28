import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
      <Input value={current.shopName} onChange={(event) => setDraft({ ...current, shopName: event.target.value })} />
      <Input value={current.contactEmail} onChange={(event) => setDraft({ ...current, contactEmail: event.target.value })} />
      <Input value={current.contactPhone} onChange={(event) => setDraft({ ...current, contactPhone: event.target.value })} />
      <Input value={current.whatsapp} onChange={(event) => setDraft({ ...current, whatsapp: event.target.value })} />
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
