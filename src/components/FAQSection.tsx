import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    question: 'Comment se déroule une séance ?',
    answer:
      'Vous choisissez votre prestation, réservez une date et un horaire, puis précisez la modalité d’échange souhaitée (WhatsApp ou e-mail). Sandrine confirme la séance et vous accompagne avec une lecture claire, posée et personnalisée.',
  },
  {
    question: 'Comment me préparer avant la consultation ?',
    answer:
      'Prenez un moment au calme pour formuler votre question ou votre intention. Inutile d’en dire trop : quelques éléments de contexte suffisent pour orienter la séance de manière précise.',
  },
  {
    question: 'Quelles sont les modalités d’échange ?',
    answer:
      'Les échanges se font par WhatsApp ou par e-mail, selon votre choix lors de la réservation. Le suivi client se fait également sur WhatsApp au +33 7 88 22 30 77.',
  },
  {
    question: 'Puis-je choisir n’importe quelle date ?',
    answer:
      'Oui. Vous pouvez sélectionner la date de votre choix à partir du mois de décembre, ainsi qu’un horaire proposé dans le formulaire de réservation.',
  },
  {
    question: 'Les échanges sont-ils confidentiels ?',
    answer:
      'Oui. Vos informations et vos échanges restent strictement privés. Aucune donnée personnelle n’est partagée à des tiers.',
  },
  {
    question: 'Puis-je annuler ou reporter un rendez-vous ?',
    answer:
      'Oui. En cas d’empêchement, contactez Sandrine dès que possible sur WhatsApp ou par e-mail afin de convenir d’un report.',
  },
  {
    question: 'Y a-t-il des limites à la consultation ?',
    answer:
      'Les consultations sont réservées aux personnes majeures. La voyance est un accompagnement intuitif et ne se substitue pas à un avis médical, juridique, financier ou psychologique.',
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 md:py-24 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              FAQ
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              Questions fréquentes
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Les réponses essentielles avant de réserver votre séance.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-neutral-200 dark:divide-neutral-800 border-y border-neutral-200 dark:border-neutral-800">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;
              const contentId = `faq-panel-${index}`;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full flex items-start justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-sm font-medium text-neutral-950 dark:text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 mt-0.5 shrink-0 text-neutral-500 dark:text-neutral-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div id={contentId} className="pb-5 pr-8">
                      <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                        {item.answer}
                      </p>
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
