import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

type LegalBlock = {
  id: string;
  title: string;
  paragraphs: string[];
};

const LEGAL_BLOCKS: LegalBlock[] = [
  {
    id: 'mentions-legales',
    title: 'Mentions légales',
    paragraphs: [
      'Éditeur du site : Sandrine Voyance (sandrinevoyance.com).',
      'Contact : contact@sandrinespirituelle.com · WhatsApp : +33 7 88 22 30 77.',
      'Statut / SIRET / adresse professionnelle : [À compléter].',
      'Directrice de la publication : [À compléter].',
      'Hébergeur : [À compléter : nom, adresse, téléphone].',
      'Le site présente des prestations de voyance intuitive et de tarologie, ainsi qu’une prise de rendez-vous en ligne.',
    ],
  },
  {
    id: 'confidentialite',
    title: 'Politique de confidentialité',
    paragraphs: [
      'Données collectées : les informations transmises via le formulaire de réservation (nom, e-mail, téléphone optionnel, message/intention, date/heure/modalité choisies) sont utilisées uniquement pour gérer la demande de rendez-vous et le suivi client.',
      'Base de traitement : exécution de la demande de l’utilisateur et intérêt légitime lié au suivi client.',
      'Destinataires : Sandrine Voyance. Les données ne sont ni vendues ni cédées à des tiers.',
      'Messagerie : les échanges de suivi client se font par WhatsApp ou e-mail selon le choix du client. Ces services peuvent traiter des données selon leurs propres politiques.',
      'Conservation : les données sont conservées le temps nécessaire au traitement de la demande et au suivi, puis supprimées ou archivées de manière limitée si nécessaire.',
      'Vos droits : vous pouvez demander l’accès, la rectification ou la suppression de vos données en écrivant à contact@sandrinespirituelle.com.',
    ],
  },
  {
    id: 'cgv',
    title: 'Réservation, annulation & conditions',
    paragraphs: [
      'Prise de rendez-vous : la demande est effectuée via le formulaire du site. La confirmation est envoyée par e-mail (si l’envoi est disponible) et/ou confirmée via WhatsApp/e-mail.',
      'Modalités d’échange : WhatsApp ou e-mail, au choix du client.',
      'Disponibilités : le client peut choisir une date à partir du mois de décembre et un horaire proposé. La disponibilité finale est confirmée par Sandrine.',
      'Délai de réponse : réponse sous 24 heures ouvrées (indicatif).',
      'Annulation / report : en cas d’empêchement, prévenir dès que possible par WhatsApp ou e-mail pour convenir d’un report.',
      'Retard : en cas de retard, la séance peut être raccourcie ou reportée selon les disponibilités.',
      'Remboursement : [À compléter selon votre politique].',
      'Public : consultations réservées aux personnes majeures.',
      'Avertissement : la voyance est un accompagnement intuitif. Elle ne remplace en aucun cas un avis médical, juridique, financier ou psychologique.',
    ],
  },
];

export function LegalSection() {
  const [openId, setOpenId] = useState<string | null>('mentions-legales');

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && LEGAL_BLOCKS.some((b) => b.id === hash)) {
        setOpenId(hash);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  return (
    <section
      id="informations-legales"
      className="py-20 md:py-24 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Informations pratiques &amp; légales
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Cadre, confidentialité et réservation.
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Les informations essentielles pour réserver en toute clarté.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {LEGAL_BLOCKS.map((block) => {
              const isOpen = openId === block.id;
              const contentId = `legal-panel-${block.id}`;
              return (
                <div key={block.id} id={block.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => setOpenId(isOpen ? null : block.id)}
                    className="w-full flex items-start justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-sm font-medium text-neutral-950 dark:text-white">
                      {block.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 mt-0.5 shrink-0 text-neutral-500 dark:text-neutral-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div id={contentId} className="pb-5 pr-2 sm:pr-8 space-y-3">
                      {block.paragraphs.map((text) => (
                        <p
                          key={text}
                          className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed"
                        >
                          {text}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
