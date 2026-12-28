import { useTranslation } from 'react-i18next';
import { persistLocale } from '@/i18n';
import { cn } from '@/utils/cn';

export function LanguageSwitcher({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { i18n, t } = useTranslation();
  const current = i18n.language === 'en' ? 'en' : 'fr';

  return (
    <div
      className={cn(
        'inline-flex rounded-lg p-1',
        tone === 'dark' ? 'border border-white/20 bg-white/5' : 'border-border border bg-white',
      )}
      role="group"
      aria-label={t('language.switch')}
    >
      {(['fr', 'en'] as const).map((locale) => (
        <button
          key={locale}
          type="button"
          className={cn(
            'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
            current === locale
              ? 'bg-orange text-white'
              : tone === 'dark'
                ? 'text-white/80 hover:text-white'
                : 'text-navy hover:bg-surface',
          )}
          onClick={() => {
            void i18n.changeLanguage(locale);
            persistLocale(locale);
          }}
        >
          {t(`language.${locale}`)}
        </button>
      ))}
    </div>
  );
}
