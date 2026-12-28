import { Menu, ShoppingCart, Truck, User, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import logo from '@/assets/logo.jpg';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { SearchBox } from '@/components/shop/SearchBox';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { cn } from '@/utils/cn';

const links = [
  { to: '/', key: 'home' },
  { to: '/boutique', key: 'shop' },
  { to: '/boutique?categorie=impression-3d', key: 'print3d' },
  { to: '/boutique?categorie=nfc', key: 'nfc' },
  { to: '/sur-mesure', key: 'custom' },
] as const;

function isNavActive(pathname: string, search: string, to: string) {
  const [path, query] = to.split('?');
  if (path === '/') return pathname === '/';
  if (query) return pathname === path && search.includes(query);
  if (path === '/boutique') return pathname === '/boutique' && !search.includes('categorie=');
  return pathname === path;
}

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const count = useCartStore((state) => state.items.reduce((total, line) => total + line.quantity, 0));
  const user = useAuthStore((state) => state.user);
  const accountTo = user ? '/compte' : '/connexion';

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-navy-dark text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-sm">
          <Truck className="text-orange h-4 w-4" />
          <span>{t('nav.delivery')}</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img src={logo} alt="Printi_el_Jaw" className="h-12 w-12 rounded-full object-cover" />
          <span className="hidden sm:block">
            <span className="text-navy block text-lg leading-tight font-semibold">Printi_el_Jaw</span>
            <span className="text-muted text-[10px] tracking-[0.18em] uppercase">
              {t('brand.tagline')}
            </span>
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-5 xl:flex">
          {links.map((link) => {
            const active = isNavActive(location.pathname, location.search, link.to);
            return (
              <Link
                key={link.key}
                to={link.to}
                className={cn(
                  'border-b-2 pb-1 text-sm font-medium',
                  active ? 'border-orange text-orange' : 'border-transparent text-navy hover:text-orange',
                )}
              >
                {t(`nav.${link.key}`)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 xl:flex">
          <SearchBox key={`${location.pathname}${location.search}`} />
          <LanguageSwitcher tone="light" />
          <Link to={accountTo} aria-label={t('nav.account')} className="text-navy hover:text-orange">
            <User className="h-5 w-5" />
          </Link>
          <Link to="/panier" aria-label={t('nav.cart')} className="relative text-navy hover:text-orange">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 ? (
              <span className="bg-orange absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] text-white">
                {count}
              </span>
            ) : null}
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-3 xl:hidden">
          <Link to="/panier" aria-label={t('nav.cart')} className="relative text-navy">
            <ShoppingCart className="h-5 w-5" />
            {count > 0 ? (
              <span className="bg-orange absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] text-white">
                {count}
              </span>
            ) : null}
          </Link>
          <button type="button" aria-label={t('nav.menu')} onClick={() => setOpen((value) => !value)}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-border border-t px-4 py-4 xl:hidden">
          <div className="mb-4">
            <SearchBox
              key={`${location.pathname}${location.search}-mobile`}
              onNavigate={() => setOpen(false)}
            />
          </div>
          <nav className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.key}
                to={link.to}
                onClick={() => setOpen(false)}
                className={cn(
                  'text-sm font-medium',
                  isNavActive(location.pathname, location.search, link.to) ? 'text-orange' : 'text-navy',
                )}
              >
                {t(`nav.${link.key}`)}
              </Link>
            ))}
            <Link to={accountTo} onClick={() => setOpen(false)} className="text-navy text-sm font-medium">
              {user ? t('auth.accountTitle') : t('auth.login')}
            </Link>
          </nav>
          <div className="mt-4">
            <LanguageSwitcher tone="light" />
          </div>
        </div>
      ) : null}
    </header>
  );
}
