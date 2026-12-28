import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import logo from '@/assets/logo.jpg';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-navy-dark mt-16 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img src={logo} alt="Printi_el_Jaw" className="h-12 w-12 rounded-full bg-white object-cover" />
            <div>
              <p className="font-semibold">Printi_el_Jaw</p>
              <p className="text-orange text-xs tracking-[0.18em] uppercase">{t('brand.tagline')}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/70">{t('footer.about')}</p>
        </div>
        <div>
          <p className="mb-3 font-semibold">{t('footer.shop')}</p>
          <div className="flex flex-col gap-2 text-sm text-white/70">
            <Link to="/boutique">{t('nav.shop')}</Link>
            <Link to="/boutique?categorie=impression-3d">{t('nav.print3d')}</Link>
            <Link to="/boutique?categorie=nfc">{t('nav.nfc')}</Link>
            <Link to="/sur-mesure">{t('nav.custom')}</Link>
          </div>
        </div>
        <div>
          <p className="mb-3 font-semibold">{t('footer.help')}</p>
          <div className="flex flex-col gap-2 text-sm text-white/70">
            <Link to="/panier">{t('nav.cart')}</Link>
            <Link to="/favoris">{t('favorites.title')}</Link>
            <Link to="/compte">{t('nav.account')}</Link>
            <a href="https://wa.me/21600000000">{t('footer.whatsapp')}</a>
          </div>
        </div>
        <div>
          <p className="mb-3 font-semibold">{t('footer.contact')}</p>
          <p className="text-sm text-white/70">{t('nav.delivery')}</p>
          <p className="mt-2 text-sm text-white/70">+216 00 000 000</p>
          <p className="text-sm text-white/70">contact@printi-el-jaw.tn</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Printi_el_Jaw. {t('footer.rights')}
      </div>
    </footer>
  );
}
