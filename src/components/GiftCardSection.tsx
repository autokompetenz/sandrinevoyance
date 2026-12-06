import { ArrowRight, Gift } from 'lucide-react';

const WHATSAPP_GIFT_URL =
  'https://wa.me/33788223077?text=' +
  encodeURIComponent(
    "Bonjour Sandrine, je souhaite offrir un bon cadeau. Pouvez-vous m'indiquer les modalités ?"
  );

export function GiftCardSection() {
  return (
    <section className="py-16 md:py-20 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3 inline-flex items-center gap-2">
              <Gift className="w-4 h-4" />
              <span>Bon cadeau</span>
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              Offrir une séance à un proche
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Vous souhaitez offrir une consultation ou une prestation ? Demandez un bon cadeau
              personnalisé par WhatsApp ou par e-mail (prestation au choix, message personnalisé,
              modalités d’utilisation).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
            <a
              href={WHATSAPP_GIFT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
            >
              <span>Demander sur WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="mailto:contact@sandrinespirituelle.com?subject=Demande%20de%20bon%20cadeau%20-%20Sandrine%20Voyance"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
            >
              <span>Demander par e-mail</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
