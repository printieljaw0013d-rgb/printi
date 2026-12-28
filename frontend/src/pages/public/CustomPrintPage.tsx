import { isValidTunisianPhone } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fetchSiteContent } from '@/services/admin-services.service';
import { fetchShippingZones } from '@/services/commerce.service';
import { createQuote } from '@/services/quotes.service';
import { useAuthStore } from '@/stores/auth-store';
import { notify } from '@/utils/notify';

export function CustomPrintPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const zonesQuery = useQuery({ queryKey: ['shipping-zones'], queryFn: fetchShippingZones });
  const contentQuery = useQuery({ queryKey: ['site-content'], queryFn: fetchSiteContent, retry: false });
  const [error, setError] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    phone: user?.phone?.replace('+216', '') ?? '',
    email: user?.email ?? '',
    governorateCode: 'tunis',
    city: '',
    address: '',
    note: '',
  });
  const priceMillimes = contentQuery.data?.settings.customPrintPriceMillimes ?? 25000;

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function isValid() {
    return (
      form.firstName.trim() &&
      form.lastName.trim() &&
      isValidTunisianPhone(form.phone) &&
      form.email.includes('@') &&
      form.governorateCode &&
      form.city.trim() &&
      form.address.trim().length >= 5 &&
      form.note.trim().length >= 3 &&
      photo
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-navy text-3xl font-semibold">{t('custom.title')}</h1>
      <p className="text-muted mt-2">{t('custom.subtitle')}</p>

      <div className="border-border mt-6 rounded-[12px] border bg-white p-5">
        <p className="text-muted text-sm">{t('custom.price')}</p>
        <Price millimes={priceMillimes} className="text-navy mt-1 text-2xl font-semibold" />
        <p className="text-muted mt-1 text-sm">{t('custom.priceHint')}</p>
      </div>

      <div className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="firstName" label={t('auth.firstName')}>
            <Input id="firstName" value={form.firstName} onChange={(event) => update('firstName', event.target.value)} />
          </FormField>
          <FormField id="lastName" label={t('auth.lastName')}>
            <Input id="lastName" value={form.lastName} onChange={(event) => update('lastName', event.target.value)} />
          </FormField>
        </div>
        <FormField id="phone" label={t('checkout.phone')} hint={t('auth.phoneHint')}>
          <Input id="phone" value={form.phone} onChange={(event) => update('phone', event.target.value)} />
        </FormField>
        <FormField id="email" label={t('auth.email')}>
          <Input id="email" type="email" value={form.email} onChange={(event) => update('email', event.target.value)} />
        </FormField>
        <FormField id="governorateCode" label={t('checkout.governorate')}>
          <Select
            id="governorateCode"
            value={form.governorateCode}
            onChange={(event) => update('governorateCode', event.target.value)}
          >
            {(zonesQuery.data ?? []).map((zone) => (
              <option key={zone.code} value={zone.code}>
                {locale === 'en' ? zone.nameEn : zone.nameFr}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="city" label={t('checkout.city')}>
          <Input id="city" value={form.city} onChange={(event) => update('city', event.target.value)} />
        </FormField>
        <FormField id="address" label={t('checkout.address')}>
          <Input id="address" value={form.address} onChange={(event) => update('address', event.target.value)} />
        </FormField>
        <FormField id="note" label={t('custom.note')}>
          <Textarea id="note" value={form.note} onChange={(event) => update('note', event.target.value)} />
        </FormField>
        <FormField id="photo" label={t('custom.photo')} hint={t('custom.photoHint')}>
          <Input
            id="photo"
            type="file"
            accept=".png,.jpg,.jpeg,.webp"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setPhoto(file);
              setPreview(file ? URL.createObjectURL(file) : '');
            }}
          />
          {preview ? <img src={preview} alt="" className="mt-3 max-h-56 rounded-[12px] object-contain" /> : null}
        </FormField>
      </div>

      {error ? <p className="text-danger mt-4 text-sm">{error}</p> : null}

      <Button
        className="mt-6"
        onClick={async () => {
          if (!isValid() || !photo) {
            setError(t('custom.invalid'));
            return;
          }
          try {
            const quote = await createQuote(
              {
                firstName: form.firstName,
                lastName: form.lastName,
                phone: form.phone,
                email: form.email,
                governorateCode: form.governorateCode,
                city: form.city,
                address: form.address,
                description: form.note,
              },
              [photo],
            );
            notify.success(t('custom.success'));
            navigate(`/devis/${quote.reference}`);
          } catch {
            setError(t('custom.error'));
          }
        }}
      >
        {t('custom.send')}
      </Button>
    </main>
  );
}
