import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { registerFormSchema } from '@/features/auth/schemas';
import { toCartInput } from '@/features/cart/map';
import { registerAccount } from '@/services/auth.service';
import { mergeAccountFavorites } from '@/services/account.service';
import { mergeUserCart } from '@/services/commerce.service';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useFavoritesStore } from '@/stores/favorites-store';
import { notify } from '@/utils/notify';
import { AuthCard } from './AuthCard';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const cartItems = useCartStore((state) => state.items);
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const replaceFavorites = useFavoritesStore((state) => state.replaceIds);
  const [error, setError] = useState('');
  const form = useForm({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', password: '' },
  });

  return (
    <AuthCard title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          setError('');
          try {
            const session = await registerAccount({
              ...values,
              phone: values.phone || undefined,
            });
            setSession(session);
            if (cartItems.length) {
              await mergeUserCart(toCartInput(cartItems));
            }
            replaceFavorites(await mergeAccountFavorites(favoriteIds));
            notify.success(t('auth.registerSuccess'));
            navigate('/compte');
          } catch {
            setError(t('auth.registerError'));
          }
        })}
      >
        <FormField id="firstName" label={t('auth.firstName')}>
          <Input id="firstName" {...form.register('firstName')} />
        </FormField>
        <FormField id="lastName" label={t('auth.lastName')}>
          <Input id="lastName" {...form.register('lastName')} />
        </FormField>
        <FormField id="email" label={t('auth.email')}>
          <Input id="email" type="email" {...form.register('email')} />
        </FormField>
        <FormField id="phone" label={t('auth.phone')} hint={t('auth.phoneHint')}>
          <Input id="phone" {...form.register('phone')} />
        </FormField>
        <FormField id="password" label={t('auth.password')} hint={t('auth.passwordHint')}>
          <Input id="password" type="password" {...form.register('password')} />
        </FormField>
        {error ? <p className="text-danger text-sm">{error}</p> : null}
        <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
          {t('auth.register')}
        </Button>
      </form>
      <Link to="/connexion" className="text-navy mt-4 inline-block text-sm">
        {t('auth.hasAccount')}
      </Link>
    </AuthCard>
  );
}
