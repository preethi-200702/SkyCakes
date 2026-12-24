import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, ShoppingBag, Menu, X, LogOut } from 'lucide-react';
import { Container } from '../ui/Container';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/#contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { cart } = useCart();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'liquid-glass border-b border-sky-900/10'
          : 'bg-cloud-50/75 backdrop-blur-sm'
      }`}
    >
      <Container>
        <nav
          aria-label="Primary Navigation"
          className="flex h-20 items-center justify-between gap-4"
        >
          {/* Brand Logo — preserves original Firefly.png transparency */}
          <Link
            to="/"
            className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
          >
            <img
              src="/Firefly.png"
              alt="SkyCakes logo"
              className="h-11 w-11 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="font-display text-2xl font-semibold tracking-tight text-sky-900">
              SkyCakes
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <ul className="hidden items-center gap-9 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="relative text-sm font-medium tracking-wide text-sky-900/80 transition-colors hover:text-sky-900 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-sky-700 after:transition-all after:duration-200 hover:after:w-full"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {isAuthenticated && (
              <li>
                <Link
                  to="/orders"
                  className="relative text-sm font-medium tracking-wide text-sky-900/80 transition-colors hover:text-sky-900 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-sky-700 after:transition-all after:duration-200 hover:after:w-full"
                >
                  My Orders
                </Link>
              </li>
            )}
            {isAdmin && (
              <li>
                <Link
                  to="/admin"
                  className="relative text-sm font-semibold tracking-wide text-sky-700 transition-colors hover:text-sky-900"
                >
                  Admin
                </Link>
              </li>
            )}
          </ul>

          {/* Action Icons & Mobile Toggle */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/shop"
              aria-label="Search cakes"
              title="Browse & search cakes"
              className="rounded-full p-2.5 text-sky-900/80 transition-colors hover:bg-sky-100/70 hover:text-sky-900"
            >
              <Search className="h-5 w-5" strokeWidth={1.6} />
            </Link>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              aria-label={isAuthenticated ? `Account (${user?.name})` : 'Sign in'}
              title={isAuthenticated ? user?.name : 'Sign in'}
              className="flex items-center gap-1.5 rounded-full p-2.5 text-sky-900/80 transition-colors hover:bg-sky-100/70 hover:text-sky-900"
            >
              <User className="h-5 w-5" strokeWidth={1.6} />
              {isAuthenticated && user?.name && (
                <span className="hidden max-w-[90px] truncate text-xs font-medium lg:inline">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping cart"
              title="Shopping cart"
              className="relative rounded-full p-2.5 text-sky-900/80 transition-colors hover:bg-sky-100/70 hover:text-sky-900"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
              {cart.itemCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-700 px-1 text-[10px] font-semibold text-cloud-50">
                  {cart.itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="hidden rounded-full p-2.5 text-sky-900/70 transition-colors hover:bg-blush-100 hover:text-sky-900 sm:inline-flex cursor-pointer"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="ml-1 rounded-full p-2.5 text-sky-900 transition-colors hover:bg-sky-100/70 md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </Container>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-sky-900/10 bg-cloud-50/95 backdrop-blur-md md:hidden"
          >
            <Container className="py-5">
              <ul className="flex flex-col gap-3">
                {NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="block py-2 text-base font-medium text-sky-900/85 transition-colors hover:text-sky-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                {isAuthenticated ? (
                  <>
                    <li>
                      <Link
                        to="/orders"
                        onClick={() => setMobileOpen(false)}
                        className="block py-2 text-base font-medium text-sky-900/85 transition-colors hover:text-sky-700"
                      >
                        My Orders
                      </Link>
                    </li>
                    {isAdmin && (
                      <li>
                        <Link
                          to="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="block py-2 text-base font-semibold text-sky-700"
                        >
                          Admin Kitchen
                        </Link>
                      </li>
                    )}
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                        }}
                        className="flex w-full items-center gap-2 py-2 text-left text-base font-medium text-blush-400 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <li>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="block py-2 text-base font-medium text-sky-700"
                    >
                      Sign In / Register
                    </Link>
                  </li>
                )}
              </ul>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
