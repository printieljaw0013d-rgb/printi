import { zodResolver } from '@hookform/resolvers/zod';
import { isStaffRole, isValidTunisianPhone } from '@printi/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { updateProfile } from '@/services/account.service';
import { logoutAccount } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { notify } from '@/utils/notify';

const profileSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isValidTunisianPhone(value)),
});

export function AccountProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clear = useAuthStore((state) => state.clear);
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone?.replace('+216', '') ?? '',
    },
  });

  if (!user) return null;

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t('account.profile')}</h1>
      <p className="text-muted mt-2">{user.email}</p>
      <form
        className="mt-6 max-w-lg space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          const next = await updateProfile({
            firstName: values.firstName,
            lastName: values.lastName,
            phone: values.phone || undefined,
          });
          setUser(next);
          notify.success(t('account.profileSaved'));
        })}
      >
        <FormField id="firstName" label={t('auth.firstName')}>
          <Input id="firstName" {...form.register('firstName')} />
        </FormField>
        <FormField id="lastName" label={t('auth.lastName')}>
          <Input id="lastName" {...form.register('lastName')} />
        </FormField>
        <FormField id="phone" label={t('auth.phone')} hint={t('auth.phoneHint')}>
          <Input id="phone" {...form.register('phone')} />
        </FormField>
        <Button type="submit">{t('account.save')}</Button>
      </form>
      {isStaffRole(user.roles) ? (
        <Button asChild variant="outline" className="mt-6">
          <Link to="/admin">{t('auth.admin')}</Link>
        </Button>
      ) : null}
      <Button
        variant="outline"
        className="mt-4"
        onClick={async () => {
          try {
            await logoutAccount();
          } catch {
            // La session locale est tout de même fermée.
          }
          clear();
          notify.success(t('auth.logoutSuccess'));
          navigate('/');
        }}
      >
        {t('auth.logout')}
      </Button>
    </div>
  );
}
