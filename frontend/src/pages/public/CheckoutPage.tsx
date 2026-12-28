import { zodResolver } from '@hookform/resolvers/zod';
import { isValidTunisianPhone } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import { FormField } from '@/components/common/FormField';
import { Price } from '@/components/common/Price';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toCartInput } from '@/features/cart/map';
import { fetchShippingZones, placeOrder, quoteCart } from '@/services/commerce.service';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { notify } from '@/utils/notify';

const checkoutSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  phone: z.string().trim().refine((value) => isValidTunisianPhone(value)),
  email: z.string().trim().email().optional().or(z.literal('')),
  governorateCode: z.string().min(1),
  city: z.string().trim().min(1),
  address: z.string().trim().min(5),
  postalCode: z.string().optional(),
  note: z.string().optional(),
});

export function CheckoutPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const user = useAuthStore((state) => state.user);
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [error, setError] = useState('');
  const zonesQuery = useQuery({ queryKey: ['shipping-zones'], queryFn: fetchShippingZones });
  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone?.replace('+216', '') ?? '',
      email: user?.email ?? '',
      governorateCode: 'tunis',
      city: '',
      address: '',
      postalCode: '',
      note: '',
    },
  });
  const governorateCode = useWatch({ control: form.control, name: 'governorateCode' });
  const quoteQuery = useQuery({
    queryKey: ['checkout-quote', items, governorateCode],
    queryFn: () =>
      quoteCart({
        items: toCartInput(items),
        governorateCode,
      }),
    enabled: items.length > 0,
  });

  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-navy text-3xl font-semibold">{t('checkout.title')}</h1>
        <p className="text-muted mt-3">{t('cart.empty')}</p>
        <Button asChild className="mt-4">
          <Link to="/boutique">{t('home.discover')}</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <h1 className="text-navy text-3xl font-semibold">{t('checkout.title')}</h1>
        <p className="text-muted mt-2">{t('checkout.subtitle')}</p>
        {step === 'form' ? (
          <form
            className="mt-6 space-y-4"
            onSubmit={form.handleSubmit(() => {
              setError('');
              setStep('review');
            })}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="firstName" label={t('auth.firstName')}>
                <Input id="firstName" {...form.register('firstName')} />
              </FormField>
              <FormField id="lastName" label={t('auth.lastName')}>
                <Input id="lastName" {...form.register('lastName')} />
              </FormField>
            </div>
            <FormField id="phone" label={t('checkout.phone')} hint={t('auth.phoneHint')}>
              <Input id="phone" {...form.register('phone')} />
            </FormField>
            <FormField id="email" label={t('checkout.email')}>
              <Input id="email" type="email" {...form.register('email')} />
            </FormField>
            <FormField id="governorateCode" label={t('checkout.governorate')}>
              <Select id="governorateCode" {...form.register('governorateCode')}>
                {(zonesQuery.data ?? []).map((zone) => (
                  <option key={zone.code} value={zone.code}>
                    {locale === 'en' ? zone.nameEn : zone.nameFr}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField id="city" label={t('checkout.city')}>
              <Input id="city" {...form.register('city')} />
            </FormField>
            <FormField id="address" label={t('checkout.address')}>
              <Input id="address" {...form.register('address')} />
            </FormField>
            <FormField id="postalCode" label={t('checkout.postalCode')}>
              <Input id="postalCode" {...form.register('postalCode')} />
            </FormField>
            <FormField id="note" label={t('checkout.note')}>
              <Textarea id="note" {...form.register('note')} />
            </FormField>
            <p className="text-navy text-sm font-medium">{t('checkout.cod')}</p>
            <Button type="submit">{t('checkout.review')}</Button>
          </form>
        ) : (
          <div className="border-border mt-6 space-y-3 rounded-[12px] border p-5">
            <p className="text-navy font-medium">
              {form.getValues('firstName')} {form.getValues('lastName')}
            </p>
            <p className="text-muted text-sm">{form.getValues('phone')}</p>
            <p className="text-muted text-sm">
              {form.getValues('address')}, {form.getValues('city')}
            </p>
            {form.getValues('note') ? <p className="text-muted text-sm">{form.getValues('note')}</p> : null}
            <p className="text-sm">{t('checkout.cod')}</p>
            {error ? <p className="text-danger text-sm">{error}</p> : null}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setStep('form')}>
                {t('checkout.edit')}
              </Button>
              <Button
                onClick={async () => {
                  try {
                    const current = form.getValues();
                    const order = await placeOrder({
                      idempotencyKey,
                      items: toCartInput(items),
                      customer: {
                        firstName: current.firstName,
                        lastName: current.lastName,
                        phone: current.phone,
                        email: current.email || undefined,
                        governorateCode: current.governorateCode,
                        city: current.city,
                        address: current.address,
                        postalCode: current.postalCode || undefined,
                        note: current.note || undefined,
                      },
                    });
                    clear();
                    notify.success(t('checkout.success'));
                    navigate(`/commande/${order.reference}`);
                  } catch {
                    setError(t('checkout.error'));
                  }
                }}
              >
                {t('checkout.confirm')}
              </Button>
            </div>
          </div>
        )}
      </div>
      <aside className="border-border h-fit rounded-[12px] border p-5">
        <h2 className="text-navy text-lg font-semibold">{t('checkout.summary')}</h2>
        <div className="mt-4 space-y-3">
          {(quoteQuery.data?.items ?? []).map((item) => (
            <div key={`${item.slug}-${item.quantity}`} className="flex justify-between gap-3 text-sm">
              <span>
                {locale === 'en' ? item.nameEn : item.nameFr} × {item.quantity}
              </span>
              <Price millimes={item.lineTotalMillimes} className="text-sm" />
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>{t('cart.subtotal')}</span>
            <Price millimes={quoteQuery.data?.subtotalMillimes ?? 0} className="text-sm" />
          </div>
          <div className="flex justify-between">
            <span>{t('checkout.shipping')}</span>
            <Price millimes={quoteQuery.data?.shippingMillimes ?? 0} className="text-sm" />
          </div>
          <div className="flex justify-between font-semibold">
            <span>{t('cart.total')}</span>
            <Price millimes={quoteQuery.data?.totalMillimes ?? 0} />
          </div>
        </div>
      </aside>
    </main>
  );
}
