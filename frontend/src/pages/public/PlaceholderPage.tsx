import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function PlaceholderPage({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation();

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-navy text-3xl font-semibold">{t(titleKey)}</h1>
      <p className="text-muted mt-3">{t('placeholder.text')}</p>
      <Button asChild className="mt-6">
        <Link to="/">{t('nav.home')}</Link>
      </Button>
    </main>
  );
}
