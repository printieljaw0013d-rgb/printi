import { isStaffRole } from '@printi/shared';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { logoutAccount } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { notify } from '@/utils/notify';

export function AccountPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);

  if (!user) {
    return null;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-navy text-3xl font-semibold">{t('auth.accountTitle')}</h1>
      <p className="text-muted mt-2">{t('auth.accountSubtitle')}</p>
      <div className="border-border mt-6 rounded-[12px] border p-6">
        <p className="text-navy font-medium">
          {user.firstName} {user.lastName}
        </p>
        <p className="text-muted mt-1 text-sm">{user.email}</p>
        <p className="text-muted mt-1 text-sm">
          {t('auth.roles')} : {user.roles.join(', ')}
        </p>
        {isStaffRole(user.roles) ? (
          <Button asChild variant="outline" className="mt-4">
            <Link to="/admin">{t('auth.admin')}</Link>
          </Button>
        ) : null}
        <Button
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
    </main>
  );
}
