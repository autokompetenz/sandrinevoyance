import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { CONSULTATIONS, PRESTATIONS, ServiceId, ServiceOption } from '../types/voyance';

interface ConsultationsSectionProps {
  selectedServiceId: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
}

function ConsultationCard({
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
      className={`group relative flex flex-col border p-6 sm:p-7 transition-all duration-200 ${
        isSelected
          ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900 shadow-[0_0_0_1px_#000] dark:shadow-[0_0_0_1px_#fff]'
          : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-neutral-400 dark:hover:border-neutral-600'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase bg-black text-white dark:bg-white dark:text-black">
          Consultation
        </span>
        <span className="text-xs text-neutral-400 dark:text-neutral-500 tabular-nums">0{item.index}</span>
      </div>

      <h4 className="font-display text-2xl md:text-[1.7rem] text-neutral-950 dark:text-white leading-tight mb-3">
        <Link
          to={`/prestations/${item.id}`}
          className="hover:underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600"
        >
          {item.title}
        </Link>
      </h4>

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-4">
        <span className="font-display text-3xl text-neutral-950 dark:text-white tabular-nums">{item.priceEur} €</span>
        <span className="inline-flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="tabular-nums">{item.durationLabel}</span>
        </span>
      </div>

      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed mb-5">
        {item.summary}
      </p>

      <div className="space-y-2 mb-6 mt-auto">
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <span className="font-semibold text-neutral-900 dark:text-neutral-200">Pour qui :</span> {item.forWho}
        </p>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
          <span className="font-semibold text-neutral-900 dark:text-neutral-200">Ce que vous recevez :</span> {item.receive}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
        >
          Réserver cette consultation
        </button>
        <Link
          to={`/prestations/${item.id}`}
          className="inline-flex items-center gap-1.5 px-2 py-2.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
        >
          <span>Voir le détail</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}

function PrestationCard({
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
      className={`group relative flex flex-col border p-5 transition-all duration-200 ${
        isSelected
          ? 'border-black dark:border-white bg-white dark:bg-neutral-900 shadow-[0_0_0_1px_#000] dark:shadow-[0_0_0_1px_#fff]'
          : 'border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 hover:bg-white dark:hover:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-600'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-neutral-500 dark:text-neutral-400">
          <Sparkles className="w-3 h-3" />
          <span>Prestation</span>
        </span>
        <span className="text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums">{String(item.index).padStart(2, '0')}</span>
      </div>

      <h4 className="font-display text-xl md:text-[1.35rem] text-neutral-950 dark:text-white leading-snug mb-3 min-h-[3.2rem]">
        <Link
          to={`/prestations/${item.id}`}
          className="hover:underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600"
        >
          {item.title}
        </Link>
      </h4>

      <div className="mb-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl text-neutral-950 dark:text-white tabular-nums">{item.priceEur} €</span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">· {item.durationLabel}</span>
        </div>
      </div>

      <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-4 line-clamp-3">
        {item.summary}
      </p>

      <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed mb-5">
        <span className="font-semibold text-neutral-800 dark:text-neutral-200">Pour qui :</span> {item.forWho}
      </p>

      <div className="flex items-center justify-between gap-3 mt-auto pt-4 border-t border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onSelect(item.id)}
          className={`text-xs font-medium transition-colors whitespace-nowrap ${
            isSelected
              ? 'text-black dark:text-white underline underline-offset-4'
              : 'text-neutral-800 dark:text-neutral-200 hover:text-black dark:hover:text-white underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700 hover:decoration-black dark:hover:decoration-white'
          }`}
        >
          {isSelected ? 'Sélectionnée' : 'Réserver'}
        </button>
        <Link
          to={`/prestations/${item.id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
        >
          <span>Détail</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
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
      className="py-20 md:py-28 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end mb-12 md:mb-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-neutral-500 dark:text-neutral-400 mb-4">
              Consultations &amp; Prestations
            </p>
            <h2
              className="font-display text-3xl md:text-5xl text-neutral-950 dark:text-white leading-[1.1] mb-5"
              style={{ textWrap: 'balance' }}
            >
              Une guidance claire, des prestations à la hauteur de votre demande.
            </h2>
            <p className="text-sm md:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
              Choisissez la formule qui vous correspond : une consultation ciblée pour une réponse rapide,
              ou une prestation dédiée pour un accompagnement plus profond. Chaque offre est expliquée clairement
              avant la réservation.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] bg-neutral-100 dark:bg-neutral-900 overflow-hidden border border-neutral-200 dark:border-neutral-800">
              {!imageFailed ? (
                <img
                  src="/src/assets/images/cards_linen_minimal_1796495314528.jpg"
                  alt="Cartes et ambiance de consultation spirituelle"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover grayscale-[15%]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-sm text-neutral-500 dark:text-neutral-400">
                  Tarologie &amp; Voyance Pure · sandrinevoyance.com
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-14 md:mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-neutral-500 dark:text-neutral-400 mb-2">01</p>
              <h3 className="font-display text-2xl md:text-3xl text-neutral-950 dark:text-white">Consultations</h3>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Réponse claire · dès 50 €</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CONSULTATIONS.map((item) => (
              <ConsultationCard
                key={item.id}
                item={item}
                isSelected={item.id === selectedServiceId}
                onSelect={onSelectService}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6 pb-4 border-b border-neutral-200 dark:border-neutral-800">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-neutral-500 dark:text-neutral-400 mb-2">02</p>
              <h3 className="font-display text-2xl md:text-3xl text-neutral-950 dark:text-white">Prestations spirituelles</h3>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Accompagnements dédiés · 150 € à 1 000 €</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {PRESTATIONS.map((item) => (
              <PrestationCard
                key={item.id}
                item={item}
                isSelected={item.id === selectedServiceId}
                onSelect={onSelectService}
              />
            ))}
          </div>
          <p className="mt-6 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-3xl">
            Chaque prestation fait l’objet d’un échange préalable. Les tarifs indiqués sont des repères : le cadre exact est confirmé avec vous avant toute réservation.
          </p>
        </div>
      </div>
    </section>
  );
}
