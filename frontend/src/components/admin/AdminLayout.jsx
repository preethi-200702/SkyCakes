import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CakeSlice,
  ClipboardList,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products & Categories', to: '/admin/products', icon: CakeSlice },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
];

export function AdminLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="bg-sky-horizon min-h-screen text-sky-900">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Mobile Top Bar */}
        <header className="liquid-glass sticky top-0 z-40 flex items-center justify-between px-5 py-3.5 lg:hidden">
          <Link to="/admin" className="flex items-center gap-2.5">
            <img src="/Firefly.png" alt="SkyCakes logo" className="h-9 w-9 object-contain" />
            <span className="font-display text-xl font-semibold text-sky-900">
              SkyCakes Admin
            </span>
          </Link>
          <button
            type="button"
            aria-label={mobileNavOpen ? 'Close admin menu' : 'Open admin menu'}
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="rounded-full p-2 text-sky-900 hover:bg-sky-100/70 cursor-pointer"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile Admin Navigation"
            className="liquid-glass border-b border-sky-900/10 px-5 py-4 lg:hidden"
          >
            <ul className="space-y-1.5">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileNavOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-sky-900 text-cloud-50'
                            : 'text-sky-900/80 hover:bg-sky-100/70'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
              <li className="border-t border-sky-900/10 pt-2">
                <Link
                  to="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2 text-sm text-sky-700"
                >
                  <Store className="h-4 w-4" />
                  <span>View Storefront</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-3 px-3.5 py-2 text-left text-sm text-blush-400 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </li>
            </ul>
          </nav>
        )}

        {/* Desktop Liquid-Glass Sidebar */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between lg:p-6">
          <div className="liquid-glass flex h-full flex-col justify-between p-6">
            <div>
              <Link to="/admin" className="flex items-center gap-3 pb-6 border-b border-sky-900/10">
                <img src="/Firefly.png" alt="SkyCakes logo" className="h-10 w-10 object-contain" />
                <div>
                  <span className="block font-display text-2xl font-semibold leading-none text-sky-900">
                    SkyCakes
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-700">
                    Admin Kitchen
                  </span>
                </div>
              </Link>

              <nav aria-label="Admin Navigation" className="mt-6">
                <ul className="space-y-1.5">
                  {ADMIN_NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          end={item.end}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-all ${
                              isActive
                                ? 'bg-gradient-to-r from-sky-900 to-sky-700 text-cloud-50 shadow-soft'
                                : 'text-sky-900/75 hover:bg-sky-100/60 hover:text-sky-900'
                            }`
                          }
                        >
                          <Icon className="h-4 w-4" strokeWidth={1.7} />
                          <span>{item.label}</span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="space-y-3 border-t border-sky-900/10 pt-5">
              <div className="px-2">
                <p className="truncate text-sm font-semibold text-sky-900">{user?.name}</p>
                <p className="truncate text-xs text-sky-900/60">{user?.email}</p>
              </div>
              <Link
                to="/"
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 transition-colors hover:bg-sky-100/60"
              >
                <Store className="h-4 w-4" />
                <span>Storefront</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs font-semibold uppercase tracking-[0.16em] text-blush-400 transition-colors hover:bg-blush-100/70 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area with Silk Page Transition */}
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:py-10 lg:pr-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-col justify-between gap-4 border-b border-sky-900/10 pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-700">
                  SkyCakes Management
                </p>
                <h1 className="mt-1 font-display text-3xl font-medium text-sky-900 sm:text-4xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1.5 text-sm text-sky-900/65">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
            </div>

            <div className="mt-8">{children}</div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
