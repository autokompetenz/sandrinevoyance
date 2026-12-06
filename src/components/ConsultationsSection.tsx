import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CONSULTATIONS, PRESTATIONS, ServiceId, ServiceOption } from '../types/voyance';

interface ConsultationsSectionProps {
  selectedServiceId: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
}

function OfferingRow({
  item,
  isSelected,
  onSelect,
}: {
  item: ServiceOption;
  isSelected: boolean;
  onSelect: (id: ServiceId) => void;
}) {
  const isConsultation = item.category === 'consultation';

  return (
    <article
      className={`py-6 px-4 sm:px-6 transition-colors duration-150 ${
        isSelected
          ? 'bg-neutral-100 dark:bg-neutral-800'
          : isConsultation
            ? 'bg-white dark:bg-neutral-950 hover:bg-neutral-50 dark:hover:bg-neutral-900/60'
            : 'bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800/70'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-1.5">
        <h4 className="font-display text-2xl text-neutral-950 dark:text-white">
          <span className="text-neutral-500 dark:text-neutral-400 tabular-nums mr-2.5">
            {item.index}.
          </span>
          <Link
            to={`/prestations/${item.id}`}
            className="hover:underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600"
          >
            {item.title}
          </Link>
        </h4>
        <div className="text-sm text-neutral-950 dark:text-white font-medium tabular-nums whitespace-nowrap shrink-0">
          <span className="text-neutral-500 dark:text-neutral-400 font-normal">
            {item.durationLabel}
          </span>
          <span aria-hidden="true" className="mx-2 text-neutral-400">
            ·
          </span>
          <span>{item.priceEur} €</span>
        </div>
      </div>

      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
        {item.summary}
      </p>
      <div className="space-y-1.5 mb-4">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <span className="font-semibold text-neutral-900 dark:text-neutral-200">Pour qui :</span> {item.forWho}
        </p>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <span className="font-semibold text-neutral-900 dark:text-neutral-200">Ce que vous recevez :</span> {item.receive}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Link
          to={`/prestations/${item.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-black dark:text-white underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600 hover:decoration-black dark:hover:decoration-white transition-colors whitespace-nowrap"
        >
          <span>Voir le détail</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
        >
          <span>{isConsultation ? 'Réserver cette consultation' : 'Réserver cette prestation'}</span>
        </button>
      </div>
    </article>
  );
}

export function ConsultationsSection({
  selectedServiceId,
  onSelectService,
}: ConsultationsSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="consultations"
      className="py-20 md:py-24 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Consultations &amp; Prestations
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Consultations ciblées et travaux spirituels sur mesure.
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-8">
              Choisissez un entretien ponctuel selon la durée souhaitée ou
              sélectionnez l’une des prestations dédiées pour réserver votre
              accompagnement directement en ligne.
            </p>

            <div className="aspect-[16/9] bg-neutral-100 dark:bg-neutral-900 overflow-hidden border border-neutral-200 dark:border-neutral-800">
              {!imageFailed ? (
                <img
                  src="/src/assets/images/cards_linen_minimal_1796495314528.jpg"
                  alt="Jeu de cartes minimaliste et pendule en bronze pour la consultation"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400">
                  Tarologie &amp; Voyance Pure · sandrinevoyance.com
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-12">
            <div>
              <div className="flex items-baseline justify-between pb-3 border-b-2 border-neutral-950 dark:border-white">
                <h3 className="text-sm font-semibold text-neutral-950 dark:text-white tracking-wide uppercase">
                  Consultations
                </h3>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  2 formules · dès 50 €
                </span>
              </div>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 border-t-0">
                {CONSULTATIONS.map((item) => (
                  <OfferingRow
                    key={item.id}
                    item={item}
                    isSelected={item.id === selectedServiceId}
                    onSelect={onSelectService}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between px-4 sm:px-6 py-4 bg-black dark:bg-white border border-black dark:border-white">
                <h3 className="text-sm font-semibold text-white dark:text-black tracking-wide uppercase">
                  Les prestations
                </h3>
                <span className="text-xs text-neutral-300 dark:text-neutral-600 tabular-nums">
                  7 prestations · 150 € à 1 000 €
                </span>
              </div>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 border-t-0">
                {PRESTATIONS.map((item) => (
                  <OfferingRow
                    key={item.id}
                    item={item}
                    isSelected={item.id === selectedServiceId}
                    onSelect={onSelectService}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
