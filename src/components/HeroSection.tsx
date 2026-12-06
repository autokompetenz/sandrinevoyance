import { useState } from 'react';
import { ArrowRight, Moon, Sun } from 'lucide-react';

interface HeroSectionProps {
  theme: 'light' | 'dark';
  onThemeChange: (nextTheme: 'light' | 'dark') => void;
  onBookClick: () => void;
}

const WHATSAPP_URL = 'https://wa.me/33788223077';

const STUDIO_FACTS = [
  { value: '15 ans', label: 'De pratique intuitive à Paris' },
  { value: '15 à 30 min', label: 'Consultations ciblées dès 50 €' },
  { value: '100 %', label: 'Échanges privés et confidentiels' },
  { value: 'WhatsApp & E-mail', label: 'Modalité d’échange au choix' },
];

export function HeroSection({
  theme,
  onThemeChange,
  onBookClick,
}: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="accueil"
      className="pt-12 pb-16 md:pt-16 md:pb-24 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-5">
                Voyance intuitive &amp; Tarologie · Paris &amp; À distance
              </p>

              <h1
                className="font-display font-normal text-neutral-950 dark:text-white tracking-[-0.02em] leading-[1.08] mb-6"
                style={{
                  fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Clarté intérieure et lecture posée de vos choix de vie.
              </h1>

              <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-xl mb-9">
                Sandrine vous accompagne sur sandrinevoyance.com à travers des
                consultations individuelles sobres, précises et sans complaisance.
                Réservez votre créneau en ligne ou contactez-la directement sur
                WhatsApp pour votre suivi client.
              </p>

              <div className="flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={onBookClick}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
                >
                  <span>Réserver une séance</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-neutral-950 dark:text-white hover:text-neutral-600 dark:hover:text-neutral-300 underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  Contacter sur WhatsApp
                </a>
              </div>
            </div>

            <div className="mt-10 lg:mt-0 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                sandrinevoyance.com · Réponse sous 24 heures ouvrées · Confidentialité absolue
              </p>

              <div
                role="group"
                aria-label="Contraste de l'interface"
                className="inline-flex items-center p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
              >
                <button
                  type="button"
                  onClick={() => onThemeChange('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    theme === 'light'
                      ? 'bg-white text-black shadow-xs'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Fond blanc</span>
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    theme === 'dark'
                      ? 'bg-black text-white'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Fond noir</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full aspect-[3/4] max-h-[560px] w-full bg-neutral-950 overflow-hidden border border-neutral-200 dark:border-neutral-800">
              {!imageFailed ? (
                <img
                  src="/assets/aistudio/6baf69eb-a828-4a67-b1cf-134b716f703b_fe788fcf.jpg"
                  alt="Espace de consultation Sandrine Voyance avec bougies, encens, minéraux et tirage de tarot"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col justify-end p-8 bg-neutral-950 text-white">
                  <p className="font-display text-3xl">Cabinet Sandrine Voyance</p>
                  <p className="text-sm text-neutral-400 mt-1">
                    Paris Saint-Germain · Consultations sur rendez-vous
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STUDIO_FACTS.map((fact) => (
            <div key={fact.label}>
              <p className="font-display text-2xl md:text-3xl text-neutral-950 dark:text-white tabular-nums">
                {fact.value}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                {fact.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
