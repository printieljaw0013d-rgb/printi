import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router';
import { Footer } from '@/components/common/Footer';
import { Header } from '@/components/common/Header';

export function PublicLayout() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a
        href="#contenu"
        className="bg-navy sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:text-white"
      >
        {t('a11y.skip')}
      </a>
      <Header />
      <div id="contenu" className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}
