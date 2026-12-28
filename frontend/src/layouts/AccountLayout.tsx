import { NavLink, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

const links = [
  { to: '/compte', key: 'account.profile', end: true },
  { to: '/compte/adresses', key: 'account.addresses' },
  { to: '/compte/commandes', key: 'account.orders' },
  { to: '/compte/favoris', key: 'account.favorites' },
  { to: '/compte/avis', key: 'account.reviews' },
  { to: '/compte/devis', key: 'account.quotes' },
];

export function AccountLayout() {
  const { t } = useTranslation();

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[220px_1fr]">
      <nav className="border-border h-fit rounded-[12px] border p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                'block rounded-[10px] px-3 py-2 text-sm',
                isActive ? 'bg-navy text-white' : 'text-navy hover:bg-surface',
              )
            }
          >
            {t(link.key)}
          </NavLink>
        ))}
      </nav>
      <div>
        <Outlet />
      </div>
    </main>
  );
}
