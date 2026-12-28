import { useTranslation } from 'react-i18next';

export function AdminSectionPage({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation();

  return (
    <div>
      <h1 className="text-navy text-3xl font-semibold">{t(titleKey)}</h1>
      <p className="text-muted mt-3">{t('admin.sectionSoon')}</p>
    </div>
  );
}
