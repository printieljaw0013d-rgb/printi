import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminShipping, updateAdminShipping } from '@/services/admin-commerce.service';
import { notify } from '@/utils/notify';

export function AdminShippingPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const shippingQuery = useQuery({ queryKey: ['admin-shipping'], queryFn: fetchAdminShipping });
  const [drafts, setDrafts] = useState<Record<string, { fee: string; threshold: string; days: string }>>({});

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.shipping')}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.commerce.governorate')}</TableHead>
            <TableHead>{t('admin.commerce.feeDt')}</TableHead>
            <TableHead>{t('admin.commerce.freeFrom')}</TableHead>
            <TableHead>{t('admin.commerce.days')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(shippingQuery.data ?? []).map((zone) => {
            const draft = drafts[zone.code] ?? {
              fee: (zone.feeMillimes / 1000).toFixed(3),
              threshold: zone.freeShippingThresholdMillimes == null ? '' : (zone.freeShippingThresholdMillimes / 1000).toFixed(3),
              days: String(zone.estimatedDays),
            };
            return (
              <TableRow key={zone.code}>
                <TableCell>{locale === 'en' ? zone.nameEn : zone.nameFr}</TableCell>
                <TableCell>
                  <Input
                    value={draft.fee}
                    onChange={(event) => setDrafts((current) => ({ ...current, [zone.code]: { ...draft, fee: event.target.value } }))}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={draft.threshold}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [zone.code]: { ...draft, threshold: event.target.value } }))
                    }
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={draft.days}
                    onChange={(event) => setDrafts((current) => ({ ...current, [zone.code]: { ...draft, days: event.target.value } }))}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    onClick={async () => {
                      await updateAdminShipping(zone.code, {
                        feeMillimes: Math.round(Number(draft.fee.replace(',', '.')) * 1000),
                        freeShippingThresholdMillimes: draft.threshold
                          ? Math.round(Number(draft.threshold.replace(',', '.')) * 1000)
                          : null,
                        estimatedDays: Number(draft.days),
                      });
                      notify.success(t('admin.catalog.saved'));
                      await shippingQuery.refetch();
                    }}
                  >
                    {t('admin.catalog.save')}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
