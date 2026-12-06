import { useState } from 'react';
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
  return (
    <article
      className={`py-6 px-4 sm:px-6 transition-colors duration-150 ${
        isSelected
          ? 'bg-neutral-50 dark:bg-neutral-900'
          : 'hover:bg-neutral-50/70 dark:hover:bg-neutral-900/50'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-1.5">
        <h4 className="font-display text-2xl text-neutral-950 dark:text-white">
          <span className="text-neutral-500 dark:text-neutral-400 tabular-nums mr-2.5">
            {item.index}.
          </span>
          {item.title}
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

      <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-3">
        {item.summary}
      </p>
      <div className="space-y-1.5 mb-3.5">
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          <span className="font-medium text-neutral-700 dark:text-neutral-300">Pour qui :</span> {item.forWho}
        </p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          <span className="font-medium text-neutral-700 dark:text-neutral-300">Ce que vous recevez :</span> {item.receive}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onSelect(item.id)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-black dark:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
      >
        <span>
          {item.category === 'consultation'
            ? 'Réserver cette consultation'
            : 'Choisir cette prestation'}
        </span>
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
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
              <div className="flex items-baseline justify-between pb-3 border-b border-neutral-950 dark:border-white">
                <h3 className="text-xs font-medium text-neutral-950 dark:text-white tracking-wide">
                  Consultations
                </h3>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  2 formules · dès 50 €
                </span>
              </div>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800">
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
              <div className="flex items-baseline justify-between pb-3 border-b border-neutral-950 dark:border-white">
                <h3 className="text-xs font-medium text-neutral-950 dark:text-white tracking-wide">
                  Les prestations
                </h3>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  7 accompagnements · 150 € à 1000 €
                </span>
              </div>
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800">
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
