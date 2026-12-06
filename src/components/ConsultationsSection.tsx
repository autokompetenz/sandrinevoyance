import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ServiceId, SERVICES } from '../types/voyance';

interface ConsultationsSectionProps {
  selectedServiceId: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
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
              Consultations &amp; Honoraires
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Quatre formats de séances adaptés à votre questionnement.
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-8">
              Chaque consultation se déroule en tête-à-tête, sans minuterie
              commerciale ni surcoût caché. Sélectionnez la formule souhaitée
              pour accéder directement aux disponibilités.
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

          <div className="lg:col-span-7 divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
            {SERVICES.map((service) => {
              const isSelected = service.id === selectedServiceId;
              return (
                <article
                  key={service.id}
                  className={`py-7 px-4 sm:px-6 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-neutral-50 dark:bg-neutral-900'
                      : 'hover:bg-neutral-50/70 dark:hover:bg-neutral-900/50'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-display text-2xl text-neutral-950 dark:text-white">
                      <span className="text-neutral-500 dark:text-neutral-400 tabular-nums mr-2.5">
                        {service.index}.
                      </span>
                      {service.title}
                    </h3>
                    <div className="text-sm text-neutral-950 dark:text-white font-medium tabular-nums whitespace-nowrap shrink-0">
                      <span>{service.durationMinutes} min</span>
                      <span aria-hidden="true" className="mx-2 text-neutral-400">
                        ·
                      </span>
                      <span>{service.priceEur} €</span>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-neutral-950 dark:text-neutral-100 mb-1.5">
                    {service.summary}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed mb-4">
                    {service.details}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectService(service.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-black dark:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    <span>Choisir cette consultation</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
