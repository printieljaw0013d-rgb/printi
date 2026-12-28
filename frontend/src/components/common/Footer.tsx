import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import logo from '@/assets/logo.jpg';
import { fetchSiteContent } from '@/services/admin-services.service';

const DEFAULT_CONTACT_EMAIL = 'printieljaw0013d@gmail.com';

export function Footer() {
  const { t } = useTranslation();
  const contentQuery = useQuery({ queryKey: ['site-content'], queryFn: fetchSiteContent, retry: false });
  const contactEmail = contentQuery.data?.settings.contactEmail?.trim() || DEFAULT_CONTACT_EMAIL;
  const contactPhone = contentQuery.data?.settings.contactPhone?.trim() ?? '';
  const whatsapp = contentQuery.data?.settings.whatsapp?.replace(/\D/g, '') ?? '';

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
            {whatsapp ? <a href={`https://wa.me/${whatsapp}`}>{t('footer.whatsapp')}</a> : null}
          </div>
        </div>
        <div>
          <p className="mb-3 font-semibold">{t('footer.contact')}</p>
          <p className="text-sm text-white/70">{t('nav.delivery')}</p>
          {contactPhone ? <p className="mt-2 text-sm text-white/70">{contactPhone}</p> : null}
          <a className="mt-2 block text-sm text-white/70" href={`mailto:${contactEmail}`}>
            {contactEmail}
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} Printi_el_Jaw. {t('footer.rights')}
      </div>
    </footer>
  );
}
