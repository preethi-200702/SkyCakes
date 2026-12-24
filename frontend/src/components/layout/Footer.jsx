import { Link } from 'react-router-dom';
import { Container } from '../ui/Container';
import { MapPin, Mail, Clock } from 'lucide-react';

const FOOTER_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/#about' },
  { label: 'Custom Atelier', to: '/#experience' },
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-sky-900/10 bg-gradient-to-b from-cloud-50 to-sky-50/80 pt-16 pb-10"
    >
      <Container>
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand Identity */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/Firefly.png"
                alt="SkyCakes logo"
                className="h-12 w-12 object-contain"
              />
              <span className="font-display text-2xl font-semibold tracking-tight text-sky-900">
                SkyCakes
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-sky-900/70">
              An artisan patisserie crafting light-as-air sponges, whipped botanical
              frostings, and sky-inspired celebration cakes.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-sm text-sky-900/75 transition-colors hover:text-sky-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
              Bakery Studio
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-sky-900/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" strokeWidth={1.6} />
                <span>Studio address placeholder — Bakery District</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sky-700" strokeWidth={1.6} />
                <span>hello@skycakes.example</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-sky-700" strokeWidth={1.6} />
                <span>Tue – Sun, 08:30 – 19:00</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-sky-900/10 pt-6 text-xs text-sky-900/55 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} SkyCakes Patisserie. All rights reserved.</p>
          <p>Crafted with care for clouds, light &amp; celebration.</p>
        </div>
      </Container>
    </footer>
  );
}
