import { useState } from 'react';
import { Star } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Claire Delmas',
    context: 'Directrice artistique, Lyon · Bilan Annuel',
    quote:
      'Avant notre entretien, j’hésitais depuis six mois à quitter mon poste salarié. La lecture de Sandrine a mis en lumière trois échéances très précises qui m’ont permis de structurer ma transition sereinement.',
  },
  {
    name: 'Thomas Verdier',
    context: 'Architecte d’intérieur, Paris · Tarot & Croisée',
    quote:
      'Aucun discours théâtral ni promesse irréaliste : une écoute calme, des repères temporels justes et un suivi client sur WhatsApp très utile après la séance.',
  },
  {
    name: 'Nadia Benali',
    context: 'Consultante indépendante, Bordeaux · Voyance Pure',
    quote:
      'La clarté de Sandrine m’a évité une erreur d’association professionnelle. Tout est posé avec tact, bienveillance et une grande discrétion.',
  },
];

export function ApproachSection() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="approche"
      className="py-20 md:py-24 bg-black text-white border-b border-neutral-800"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-16">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[380px] max-h-[540px] bg-neutral-900 overflow-hidden border border-neutral-800">
              {!imageFailed ? (
                <img
                  src="/src/assets/images/portrait_sandrine_editorial_1796495314866.jpg"
                  alt="Portrait éditorial de Sandrine dans son cabinet parisien"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-end p-8">
                  <p className="font-display text-3xl text-white">Sandrine</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-neutral-400 mb-3">
              À propos de Sandrine
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-white leading-tight mb-6"
              style={{ textWrap: 'balance' }}
            >
              Une voyance contemporaine, ancrée dans l’écoute et le libre arbitre.
            </h2>

            <div className="space-y-4 text-sm md:text-base text-neutral-300 leading-relaxed">
              <p>
                Depuis quinze ans, Sandrine accompagne des personnes en quête de clarté
                à Paris et à distance. Sa pratique associe la voyance pure — par
                perceptions directes — à la rigueur symbolique du Tarot de Marseille.
              </p>
              <p>
                Chaque séance vise à vous restituer des éléments concrets et intérieurs
                pour éclairer vos choix, sans vous placer en situation de dépendance.
                L’échange reste sobre, bienveillant et sans promesses irréalistes.
              </p>
              <p>
                Vous pouvez venir avec une question précise (relation, travail, décision,
                blocage) ou simplement faire le point. Le suivi se fait ensuite par
                WhatsApp ou e-mail, selon la modalité choisie.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-neutral-400">
              <div>
                <p className="font-medium text-white mb-1">Sans complaisance</p>
                <p>Une parole honnête, nuancée et constructive.</p>
              </div>
              <div>
                <p className="font-medium text-white mb-1">Cadre éthique</p>
                <p>Aucun sujet médical, ni promesse irréaliste.</p>
              </div>
              <div>
                <p className="font-medium text-white mb-1">Confidentialité</p>
                <p>Échanges privés par WhatsApp ou e-mail.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-neutral-800">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-neutral-400 mb-2">
                Avis clients
              </p>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-white" aria-label="Note 5 sur 5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-sm text-white font-medium tabular-nums">5,0/5</span>
                <span className="text-xs text-neutral-400">· accompagnement apprécié pour sa clarté et sa bienveillance</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="bg-neutral-950 border border-neutral-800 p-6 flex flex-col justify-between"
              >
                <div className="flex items-center gap-0.5 text-white mb-4" aria-label="Note 5 sur 5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-neutral-100 leading-relaxed mb-6">
                  « {item.quote} »
                </p>
                <footer className="pt-4 border-t border-neutral-800">
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <p className="text-xs text-neutral-400 mt-0.5">{item.context}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
