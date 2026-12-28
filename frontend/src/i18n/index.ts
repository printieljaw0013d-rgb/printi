import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type SupportedLocale } from '@printi/shared';
import en from './locales/en.json';
import fr from './locales/fr.json';

const STORAGE_KEY = 'printi.locale';

function readStoredLocale(): SupportedLocale {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'fr' || stored === 'en') {
    return stored;
  }

  const fallback = import.meta.env.VITE_DEFAULT_LOCALE;
  return fallback === 'en' ? 'en' : DEFAULT_LOCALE;
}

export function persistLocale(locale: SupportedLocale) {
  localStorage.setItem(STORAGE_KEY, locale);
  document.documentElement.lang = locale;
  document.documentElement.dir = 'ltr';
}

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr },
    en: { translation: en },
  },
  lng: typeof window === 'undefined' ? DEFAULT_LOCALE : readStoredLocale(),
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: [...SUPPORTED_LOCALES],
  interpolation: { escapeValue: false },
});

if (typeof window !== 'undefined') {
  persistLocale((i18n.language === 'en' ? 'en' : 'fr') as SupportedLocale);
}

export default i18n;
