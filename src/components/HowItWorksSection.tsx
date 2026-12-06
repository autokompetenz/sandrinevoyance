const STEPS = [
  {
    number: '01',
    title: 'Choisissez votre prestation',
    description:
      'Sélectionnez la consultation ou le travail spirituel qui correspond à votre besoin.',
  },
  {
    number: '02',
    title: 'Réservez votre créneau',
    description:
      'Indiquez la date souhaitée (à partir de décembre), l’horaire et vos coordonnées.',
  },
  {
    number: '03',
    title: 'Échangez sur WhatsApp ou par e-mail',
    description:
      'Sandrine vous confirme la séance et assure votre suivi client sur le canal choisi.',
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-14 md:py-16 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
            Comment ça se passe
          </p>
          <h2
            className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Une prise de rendez-vous simple, en 3 étapes.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 p-6"
            >
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 tabular-nums mb-3">
                {step.number}
              </p>
              <h3 className="text-base font-medium text-neutral-950 dark:text-white mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
