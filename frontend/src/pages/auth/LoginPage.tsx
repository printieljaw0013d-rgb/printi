import { isStaffRole } from '@printi/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { loginFormSchema } from '@/features/auth/schemas';
import { loginAccount } from '@/services/auth.service';
import { mergeAccountFavorites } from '@/services/account.service';
import { mergeUserCart } from '@/services/commerce.service';
import { toCartInput } from '@/features/cart/map';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useFavoritesStore } from '@/stores/favorites-store';
import { notify } from '@/utils/notify';
import { AuthCard } from './AuthCard';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const cartItems = useCartStore((state) => state.items);
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const replaceFavorites = useFavoritesStore((state) => state.replaceIds);
  const [error, setError] = useState('');
  const form = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <AuthCard title={t('auth.loginTitle')} subtitle={t('auth.loginSubtitle')}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          setError('');
          try {
            const session = await loginAccount(values);
            setSession(session);
            if (cartItems.length) {
              await mergeUserCart(toCartInput(cartItems));
            }
            replaceFavorites(await mergeAccountFavorites(favoriteIds));
            notify.success(t('auth.loginSuccess'));
            navigate(params.get('next') || (isStaffRole(session.user.roles) ? '/admin/dashboard' : '/compte'));
          } catch {
            setError(t('auth.loginError'));
          }
        })}
      >
        <FormField id="email" label={t('auth.email')} error={form.formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" {...form.register('email')} />
        </FormField>
        <FormField id="password" label={t('auth.password')} error={form.formState.errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" {...form.register('password')} />
        </FormField>
        {error ? <p className="text-danger text-sm">{error}</p> : null}
        <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
          {t('auth.login')}
        </Button>
      </form>
      <div className="mt-4 flex flex-col gap-2 text-sm">
        <Link to="/mot-de-passe-oublie" className="text-orange">
          {t('auth.forgot')}
        </Link>
        <Link to="/inscription" className="text-navy">
          {t('auth.noAccount')}
        </Link>
      </div>
    </AuthCard>
  );
}
