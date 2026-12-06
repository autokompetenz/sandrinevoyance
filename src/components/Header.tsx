import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onBookClick?: () => void;
}

const WHATSAPP_URL = 'https://wa.me/33788223077';

const NAV_LINKS = [
  { href: '#consultations', label: 'Consultations' },
  { href: '#approche', label: 'À propos' },
  { href: '#rendez-vous', label: 'Rendez-vous' },
  { href: '#faq', label: 'FAQ' },
  { href: WHATSAPP_URL, label: 'Suivi client', external: true },
] as const;

export function Header({ onBookClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const goToBooking = () => {
    if (onBookClick) {
      onBookClick();
      return;
    }
    navigate('/?service=consultation-15#rendez-vous');
  };

  const resolveHref = (href: string) => {
    if (href.startsWith('#')) return location.pathname === '/' ? href : `/${href}`;
    return href;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-2xl font-medium tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
        >
          Sandrine Voyance
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600 dark:text-neutral-300"
        >
          {NAV_LINKS.map((link) => {
            const external = 'external' in link && link.external;
            const href = resolveHref(link.href);
            return (
              <a
                key={link.href}
                href={href}
                {...(external
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="hover:text-black dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={goToBooking}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
          >
            Prendre rendez-vous
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-neutral-950 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-6 py-4 space-y-3">
          <nav className="flex flex-col space-y-2.5 text-sm font-medium text-neutral-950 dark:text-white">
            {NAV_LINKS.map((link) => {
              const external = 'external' in link && link.external;
              const href = resolveHref(link.href);
              return (
                <a
                  key={link.href}
                  href={href}
                  {...(external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 hover:text-neutral-500 dark:hover:text-neutral-300 transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              goToBooking();
            }}
            className="w-full py-2.5 px-4 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
          >
            Prendre rendez-vous
          </button>
        </div>
      )}
    </header>
  );
}
