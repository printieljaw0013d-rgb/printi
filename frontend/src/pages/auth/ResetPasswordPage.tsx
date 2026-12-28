import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resetFormSchema } from '@/features/auth/schemas';
import { resetPassword } from '@/services/auth.service';
import { notify } from '@/utils/notify';
import { AuthCard } from './AuthCard';

function readRecoveryToken(searchToken: string | null) {
  if (searchToken) return searchToken;
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return hash.get('access_token');
}

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = useMemo(() => readRecoveryToken(params.get('token')), [params]);
  const [error, setError] = useState('');
  const form = useForm({
    resolver: zodResolver(resetFormSchema),
    defaultValues: { password: '' },
  });

  return (
    <AuthCard title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          if (!token) {
            setError(t('auth.resetMissing'));
            return;
          }
          try {
            await resetPassword({ token, password: values.password });
            notify.success(t('auth.resetSuccess'));
            navigate('/connexion');
          } catch {
            setError(t('auth.resetError'));
          }
        })}
      >
        <FormField id="password" label={t('auth.newPassword')} hint={t('auth.passwordHint')}>
          <Input id="password" type="password" {...form.register('password')} />
        </FormField>
        {error ? <p className="text-danger text-sm">{error}</p> : null}
        <Button className="w-full" type="submit">
          {t('auth.reset')}
        </Button>
      </form>
      <Link to="/connexion" className="text-navy mt-4 inline-block text-sm">
        {t('auth.backToLogin')}
      </Link>
    </AuthCard>
  );
}
