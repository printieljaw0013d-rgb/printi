import { zodResolver } from '@hookform/resolvers/zod';
import { isValidTunisianPhone } from '@printi/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { createAddress, deleteAddress, fetchAddresses } from '@/services/account.service';
import { fetchShippingZones } from '@/services/commerce.service';
import { notify } from '@/utils/notify';

const addressSchema = z.object({
  label: z.string().trim().min(1),
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  phone: z.string().trim().refine((value) => isValidTunisianPhone(value)),
  governorateCode: z.string().min(1),
  city: z.string().trim().min(1),
  addressLine: z.string().trim().min(5),
  postalCode: z.string().optional(),
});

export function AccountAddressesPage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const queryClient = useQueryClient();
  const addressesQuery = useQuery({ queryKey: ['account-addresses'], queryFn: fetchAddresses });
  const zonesQuery = useQuery({ queryKey: ['shipping-zones'], queryFn: fetchShippingZones });
  const form = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Domicile',
      firstName: '',
      lastName: '',
      phone: '',
      governorateCode: 'tunis',
      city: '',
      addressLine: '',
      postalCode: '',
    },
  });
  const createMutation = useMutation({
    mutationFn: createAddress,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
      form.reset();
      notify.success(t('account.addressSaved'));
    },
  });

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t('account.addresses')}</h1>
      <div className="mt-6 space-y-3">
        {(addressesQuery.data ?? []).map((address) => (
          <div key={address.id} className="border-border rounded-[12px] border p-4">
            <p className="text-navy font-medium">
              {address.label}
              {address.isDefault ? ` · ${t('account.defaultAddress')}` : ''}
            </p>
            <p className="text-muted mt-1 text-sm">
              {address.firstName} {address.lastName} · {address.phone}
            </p>
            <p className="text-muted text-sm">
              {address.addressLine}, {address.city}
            </p>
            <Button
              variant="ghost"
              className="mt-2"
              onClick={async () => {
                await deleteAddress(address.id);
                await queryClient.invalidateQueries({ queryKey: ['account-addresses'] });
              }}
            >
              {t('account.delete')}
            </Button>
          </div>
        ))}
      </div>
      <form
        className="mt-8 max-w-lg space-y-4"
        onSubmit={form.handleSubmit((values) => createMutation.mutate({ ...values, isDefault: true }))}
      >
        <FormField id="label" label={t('account.label')}>
          <Input id="label" {...form.register('label')} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="firstName" label={t('auth.firstName')}>
            <Input id="firstName" {...form.register('firstName')} />
          </FormField>
          <FormField id="lastName" label={t('auth.lastName')}>
            <Input id="lastName" {...form.register('lastName')} />
          </FormField>
        </div>
        <FormField id="phone" label={t('checkout.phone')}>
          <Input id="phone" {...form.register('phone')} />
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
        <FormField id="addressLine" label={t('checkout.address')}>
          <Input id="addressLine" {...form.register('addressLine')} />
        </FormField>
        <Button type="submit">{t('account.addAddress')}</Button>
      </form>
    </div>
  );
}
