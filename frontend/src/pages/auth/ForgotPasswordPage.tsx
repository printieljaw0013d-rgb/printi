import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { forgotFormSchema } from '@/features/auth/schemas';
import { forgotPassword } from '@/services/auth.service';
import { AuthCard } from './AuthCard';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const form = useForm({
    resolver: zodResolver(forgotFormSchema),
    defaultValues: { email: '' },
  });

  return (
    <AuthCard title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')}>
      <form
        className="space-y-4"
        onSubmit={form.handleSubmit(async (values) => {
          const result = await forgotPassword(values);
          setMessage(result.message);
          setDemoToken(result.demoResetToken);
        })}
      >
        <FormField id="email" label={t('auth.email')}>
          <Input id="email" type="email" {...form.register('email')} />
        </FormField>
        <Button className="w-full" type="submit">
          {t('auth.sendReset')}
        </Button>
      </form>
      {message ? <p className="text-muted mt-4 text-sm">{message}</p> : null}
      {demoToken ? (
        <Link to={`/reinitialisation?token=${encodeURIComponent(demoToken)}`} className="text-orange mt-3 inline-block text-sm">
          {t('auth.openReset')}
        </Link>
      ) : null}
      <Link to="/connexion" className="text-navy mt-4 inline-block text-sm">
        {t('auth.backToLogin')}
      </Link>
    </AuthCard>
  );
}
