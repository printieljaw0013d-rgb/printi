import { isValidTunisianPhone } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fetchShippingZones } from '@/services/commerce.service';
import { createQuote } from '@/services/quotes.service';
import { useAuthStore } from '@/stores/auth-store';
import { notify } from '@/utils/notify';

const STEPS = ['identity', 'project', 'files', 'review'] as const;

export function CustomPrintPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const zonesQuery = useQuery({ queryKey: ['shipping-zones'], queryFn: fetchShippingZones });
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [form, setForm] = useState({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    phone: user?.phone?.replace('+216', '') ?? '',
    email: user?.email ?? '',
    governorateCode: 'tunis',
    projectName: '',
    description: '',
    dimensions: '',
    materialSlug: 'pla',
    colorSlug: 'orange',
    quantity: '1',
    budgetDinars: '',
    desiredDate: '',
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validateStep() {
    if (step === 0) {
      return (
        form.firstName.trim() &&
        form.lastName.trim() &&
        isValidTunisianPhone(form.phone) &&
        form.email.includes('@') &&
        form.governorateCode
      );
    }
    if (step === 1) {
      return form.projectName.trim().length >= 2 && form.description.trim().length >= 10 && Number(form.quantity) >= 1;
    }
    return true;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-navy text-3xl font-semibold">{t('custom.title')}</h1>
      <p className="text-muted mt-2">{t('custom.subtitle')}</p>
      <p className="text-navy mt-4 text-sm font-medium">
        {t('custom.step')} {step + 1} / 4 · {t(`custom.steps.${STEPS[step]}`)}
      </p>

      <div className="mt-6 space-y-4">
        {step === 0 ? (
          <>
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
          </>
        ) : null}

        {step === 1 ? (
          <>
            <FormField id="projectName" label={t('custom.projectName')}>
              <Input id="projectName" value={form.projectName} onChange={(event) => update('projectName', event.target.value)} />
            </FormField>
            <FormField id="description" label={t('custom.description')}>
              <Textarea id="description" value={form.description} onChange={(event) => update('description', event.target.value)} />
            </FormField>
            <FormField id="dimensions" label={t('custom.dimensions')}>
              <Input id="dimensions" value={form.dimensions} onChange={(event) => update('dimensions', event.target.value)} />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="materialSlug" label={t('custom.material')}>
                <Select id="materialSlug" value={form.materialSlug} onChange={(event) => update('materialSlug', event.target.value)}>
                  <option value="pla">PLA</option>
                  <option value="petg">PETG</option>
                  <option value="abs">ABS</option>
                </Select>
              </FormField>
              <FormField id="colorSlug" label={t('custom.color')}>
                <Select id="colorSlug" value={form.colorSlug} onChange={(event) => update('colorSlug', event.target.value)}>
                  <option value="blanc">{t('custom.colors.white')}</option>
                  <option value="noir">{t('custom.colors.black')}</option>
                  <option value="orange">{t('custom.colors.orange')}</option>
                </Select>
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="quantity" label={t('custom.quantity')}>
                <Input id="quantity" type="number" min={1} value={form.quantity} onChange={(event) => update('quantity', event.target.value)} />
              </FormField>
              <FormField id="budgetDinars" label={t('custom.budget')}>
                <Input id="budgetDinars" type="number" min={0} value={form.budgetDinars} onChange={(event) => update('budgetDinars', event.target.value)} />
              </FormField>
            </div>
            <FormField id="desiredDate" label={t('custom.desiredDate')}>
              <Input id="desiredDate" type="date" value={form.desiredDate} onChange={(event) => update('desiredDate', event.target.value)} />
            </FormField>
          </>
        ) : null}

        {step === 2 ? (
          <FormField id="files" label={t('custom.files')} hint={t('custom.filesHint')}>
            <Input
              id="files"
              type="file"
              multiple
              accept=".stl,.obj,.png,.jpg,.jpeg,.pdf"
              onChange={(event) => setFiles(Array.from(event.target.files ?? []).slice(0, 5))}
            />
            {files.length ? (
              <ul className="text-muted mt-2 text-sm">
                {files.map((file) => (
                  <li key={file.name}>{file.name}</li>
                ))}
              </ul>
            ) : null}
          </FormField>
        ) : null}

        {step === 3 ? (
          <div className="border-border space-y-2 rounded-[12px] border p-5 text-sm">
            <p className="text-navy font-medium">
              {form.firstName} {form.lastName}
            </p>
            <p>{form.phone} · {form.email}</p>
            <p className="font-medium">{form.projectName}</p>
            <p className="text-muted">{form.description}</p>
            <p>
              {form.materialSlug.toUpperCase()} · {form.colorSlug} · {form.quantity}
            </p>
            {files.map((file) => (
              <p key={file.name}>{file.name}</p>
            ))}
          </div>
        ) : null}
      </div>

      {error ? <p className="text-danger mt-4 text-sm">{error}</p> : null}

      <div className="mt-6 flex flex-wrap gap-3">
        {step > 0 ? (
          <Button variant="outline" onClick={() => setStep((current) => current - 1)}>
            {t('custom.back')}
          </Button>
        ) : null}
        {step < 3 ? (
          <Button
            onClick={() => {
              if (!validateStep()) {
                setError(t('custom.invalid'));
                return;
              }
              setError('');
              setStep((current) => current + 1);
            }}
          >
            {t('custom.next')}
          </Button>
        ) : (
          <Button
            onClick={async () => {
              try {
                const quote = await createQuote(
                  {
                    firstName: form.firstName,
                    lastName: form.lastName,
                    phone: form.phone,
                    email: form.email,
                    governorateCode: form.governorateCode,
                    projectName: form.projectName,
                    description: form.description,
                    dimensions: form.dimensions || undefined,
                    materialSlug: form.materialSlug,
                    colorSlug: form.colorSlug,
                    quantity: Number(form.quantity),
                    budgetMillimes: form.budgetDinars ? Math.round(Number(form.budgetDinars) * 1000) : undefined,
                    desiredDate: form.desiredDate || undefined,
                  },
                  files,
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
        )}
      </div>
    </main>
  );
}
