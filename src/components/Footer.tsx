interface FooterProps {
  theme: 'light' | 'dark';
  onThemeChange: (nextTheme: 'light' | 'dark') => void;
}

export function Footer({ theme, onThemeChange }: FooterProps) {
  return (
    <footer className="bg-white dark:bg-neutral-950 py-12 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="font-display text-2xl text-neutral-950 dark:text-white">
              Sandrine Voyance
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              sandrinevoyance.com · contact@sandrinevoyance.com · Paris 6e &amp; Visioconférence
            </p>
          </div>

          <nav
            aria-label="Liens de pied de page"
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-300"
          >
            <a
              href="#consultations"
              className="hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Consultations
            </a>
            <a
              href="#approche"
              className="hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Approche
            </a>
            <a
              href="#rendez-vous"
              className="hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Rendez-vous
            </a>
            <a
              href="#messagerie"
              className="hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
            >
              Messagerie sécurisée
            </a>
            <button
              type="button"
              onClick={() => onThemeChange(theme === 'light' ? 'dark' : 'light')}
              className="underline underline-offset-4 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
            >
              {theme === 'light' ? 'Passer en fond noir' : 'Passer en fond blanc'}
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <p>
            © {new Date().getFullYear()} Sandrine Voyance (sandrinevoyance.com). Tous droits réservés.
          </p>
          <p>
            Consultations réservées aux personnes majeures. La voyance ne se substitue pas à un avis médical ou juridique.
          </p>
        </div>
      </div>
    </footer>
  );
}
