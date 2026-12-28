import {
  BarChart3,
  Bell,
  Boxes,
  ClipboardList,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Palette,
  Percent,
  Settings,
  Star,
  Truck,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router';
import logo from '@/assets/logo.jpg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchAdminNotifications, markAdminNotificationRead } from '@/services/admin-services.service';
import { logoutAccount } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/utils/cn';
import { notify } from '@/utils/notify';

const links = [
  { to: '/admin/dashboard', key: 'admin.nav.dashboard', icon: LayoutDashboard },
  { to: '/admin/commandes', key: 'admin.nav.orders', icon: ClipboardList },
  { to: '/admin/produits', key: 'admin.nav.products', icon: Package },
  { to: '/admin/categories', key: 'admin.nav.categories', icon: FolderTree },
  { to: '/admin/personnalisations', key: 'admin.nav.customizations', icon: Palette },
  { to: '/admin/stocks', key: 'admin.nav.stocks', icon: Boxes },
  { to: '/admin/clients', key: 'admin.nav.customers', icon: Users },
  { to: '/admin/devis', key: 'admin.nav.quotes', icon: FileText },
  { to: '/admin/nfc', key: 'admin.nav.nfc', icon: Wifi },
  { to: '/admin/promotions', key: 'admin.nav.promotions', icon: Percent },
  { to: '/admin/avis', key: 'admin.nav.reviews', icon: Star },
  { to: '/admin/livraison', key: 'admin.nav.shipping', icon: Truck },
  { to: '/admin/contenu', key: 'admin.nav.content', icon: FileText },
  { to: '/admin/statistiques', key: 'admin.nav.stats', icon: BarChart3 },
  { to: '/admin/utilisateurs', key: 'admin.nav.users', icon: Users },
  { to: '/admin/parametres', key: 'admin.nav.settings', icon: Settings },
];

export function AdminLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clear = useAuthStore((state) => state.clear);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const notificationsQuery = useQuery({ queryKey: ['admin-notifications'], queryFn: fetchAdminNotifications });
  const unread = (notificationsQuery.data ?? []).filter((item) => !item.isRead).length;

  async function logout() {
    try {
      await logoutAccount();
    } catch {
      // La session locale est tout de même fermée.
    }
    clear();
    notify.success(t('auth.logoutSuccess'));
    navigate('/');
  }

  const sidebar = (
    <aside
      className={cn(
        'bg-navy flex h-screen flex-col text-white',
        collapsed ? 'w-[76px]' : 'w-64',
      )}
    >
      <div className="flex items-center gap-3 px-4 py-4">
        <img src={logo} alt="" className="h-10 w-10 rounded-full object-cover" />
        {collapsed ? null : (
          <div>
            <p className="text-sm font-semibold">Printi_el_Jaw</p>
            <p className="text-xs text-white/70">{t('admin.space')}</p>
          </div>
        )}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm',
                  isActive ? 'bg-orange text-white' : 'text-white/80 hover:bg-white/10',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {collapsed ? null : t(link.key)}
            </NavLink>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={logout}
        className="mx-2 mb-4 flex items-center gap-3 rounded-[10px] px-3 py-2 text-sm text-white/80 hover:bg-white/10"
      >
        <LogOut className="h-4 w-4" />
        {collapsed ? null : t('auth.logout')}
      </button>
    </aside>
  );

  return (
    <div className="bg-surface flex min-h-screen">
      <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="h-full">{sidebar}</div>
          <button type="button" className="flex-1 bg-black/40" onClick={() => setMobileOpen(false)} />
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b bg-white px-4 py-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={t('admin.toggleSidebar')}
          >
            {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
          </Button>
          <Input className="max-w-sm" placeholder={t('admin.search')} />
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                className="relative"
                aria-label={t('admin.notifications')}
                onClick={() => setNotesOpen((value) => !value)}
              >
                <Bell className="text-navy h-5 w-5" />
                {unread ? (
                  <span className="bg-orange absolute -top-1 -right-1 h-4 min-w-4 rounded-full px-1 text-[10px] text-white">
                    {unread}
                  </span>
                ) : null}
              </button>
              {notesOpen ? (
                <div className="absolute right-0 z-20 mt-2 w-72 rounded-[12px] border bg-white p-3 shadow-lg">
                  {(notificationsQuery.data ?? []).length === 0 ? (
                    <p className="text-muted text-sm">{t('admin.services.noNotifications')}</p>
                  ) : (
                    (notificationsQuery.data ?? []).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="block w-full border-b py-2 text-left text-sm last:border-0"
                        onClick={async () => {
                          await markAdminNotificationRead(item.id);
                          await notificationsQuery.refetch();
                        }}
                      >
                        <span className={item.isRead ? 'text-muted' : 'text-navy font-medium'}>
                          {item.titleFr}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>
            <div className="bg-navy flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white">
              {(user?.firstName?.[0] ?? 'A').toUpperCase()}
              {(user?.lastName?.[0] ?? '').toUpperCase()}
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-navy text-sm font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-muted text-xs">{user?.email}</p>
            </div>
          </div>
        </header>
        <div className="flex-1 p-4 lg:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
