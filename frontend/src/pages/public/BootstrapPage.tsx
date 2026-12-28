import { APP_NAME } from '@printi/shared';
import { motion } from 'framer-motion';
import { CheckCircle2, RefreshCw, ServerCrash } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import logo from '@/assets/logo.jpg';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { useHealth } from '@/hooks/useHealth';

export function BootstrapPage() {
  const { t } = useTranslation();
  const health = useHealth();

  return (
    <div className="bg-surface min-h-screen">
      <header className="bg-navy-dark text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt={APP_NAME}
              className="h-12 w-12 rounded-full bg-white object-cover"
            />
            <div>
              <p className="text-lg leading-tight font-semibold">{t('brand.name')}</p>
              <p className="text-orange text-xs tracking-[0.18em] uppercase">
                {t('brand.tagline')}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="border-border rounded-[12px] border bg-white p-6 shadow-sm md:p-8"
        >
          <p className="text-orange text-sm font-medium">{t('bootstrap.kicker')}</p>
          <h1 className="text-navy mt-2 text-3xl font-semibold md:text-4xl">
            {t('bootstrap.title')}
          </h1>
          <p className="text-muted mt-3">{t('bootstrap.subtitle')}</p>

          <div className="border-border bg-surface mt-8 rounded-[12px] border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-navy text-lg font-semibold">{t('bootstrap.healthTitle')}</h2>
              <StatusBadge
                loading={health.isLoading}
                ok={health.isSuccess}
                checkingLabel={t('bootstrap.checking')}
                onlineLabel={t('bootstrap.online')}
                offlineLabel={t('bootstrap.offline')}
              />
            </div>

            {health.isError ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="text-danger text-sm">{t('bootstrap.offline')}</p>
                <Button onClick={() => void health.refetch()}>
                  <RefreshCw className="h-4 w-4" />
                  {t('bootstrap.retry')}
                </Button>
              </div>
            ) : null}

            {health.data ? (
              <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                <HealthItem label={t('bootstrap.service')} value={health.data.service} />
                <HealthItem label={t('bootstrap.version')} value={health.data.version} />
                <HealthItem label={t('bootstrap.environment')} value={health.data.environment} />
                <HealthItem label={t('bootstrap.timezone')} value={health.data.timezone} />
                <HealthItem
                  label={t('bootstrap.uptime')}
                  value={`${health.data.uptimeSeconds} ${t('bootstrap.seconds')}`}
                />
              </dl>
            ) : null}
          </div>

          <p className="text-muted mt-6 text-sm">{t('bootstrap.next')}</p>
          <Button asChild variant="outline" className="mt-4">
            <Link to="/design-system">{t('bootstrap.designLink')}</Link>
          </Button>
        </motion.section>
      </main>
    </div>
  );
}

function StatusBadge({
  loading,
  ok,
  checkingLabel,
  onlineLabel,
  offlineLabel,
}: {
  loading: boolean;
  ok: boolean;
  checkingLabel: string;
  onlineLabel: string;
  offlineLabel: string;
}) {
  if (loading) {
    return <span className="text-muted text-sm">{checkingLabel}</span>;
  }

  if (ok) {
    return (
      <span className="text-success inline-flex items-center gap-2 text-sm font-medium">
        <CheckCircle2 className="h-4 w-4" />
        {onlineLabel}
      </span>
    );
  }

  return (
    <span className="text-danger inline-flex items-center gap-2 text-sm font-medium">
      <ServerCrash className="h-4 w-4" />
      {offlineLabel}
    </span>
  );
}

function HealthItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border rounded-lg border bg-white px-4 py-3">
      <dt className="text-muted text-xs tracking-wide uppercase">{label}</dt>
      <dd className="text-ink mt-1 font-medium">{value}</dd>
    </div>
  );
}
