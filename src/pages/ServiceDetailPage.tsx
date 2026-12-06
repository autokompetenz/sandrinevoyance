import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Euro, MessageCircle } from 'lucide-react';
import { SERVICES } from '../types/voyance';

const WHATSAPP_NUMBER = '33788223077';

export function ServiceDetailPage() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const service = SERVICES.find((s) => s.id === serviceId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [serviceId]);

  if (!service) {
    return (
      <main className="min-h-[60vh] bg-white dark:bg-neutral-950">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-4">Prestation introuvable.</p>
          <Link to="/" className="text-sm font-medium underline underline-offset-4">Retour à l’accueil</Link>
        </div>
      </main>
    );
  }

  const isConsultation = service.category === 'consultation';
  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(`Bonjour Sandrine, je souhaite en savoir plus sur "${service.title}" (${service.priceEur} €).`);

  return (
    <main className="bg-white dark:bg-neutral-950 transition-colors">
      <section className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900">
        <div className="max-w-6xl mx-auto px-6 py-10 md:py-14">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour</span>
          </button>

          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
            {isConsultation ? 'Consultation' : 'Prestation'} · {service.index}
          </p>

          <h1
            className="font-display text-4xl md:text-5xl text-neutral-950 dark:text-white leading-tight mb-5"
            style={{ textWrap: 'balance' }}
          >
            {service.title}
          </h1>

          <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-2xl mb-8">
            {service.summary}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-2 px-3 py-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-950 dark:text-white">
              <Euro className="w-4 h-4" />
              <span className="font-medium tabular-nums">{service.priceEur} €</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-950 dark:text-white">
              <Clock className="w-4 h-4" />
              <span className="tabular-nums">{service.durationLabel}</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-2 bg-black text-white dark:bg-white dark:text-black border border-black dark:border-white">
              <span className="font-medium">{isConsultation ? 'Consultation' : 'Prestation dédiée'}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">Pour qui</p>
              <p className="text-base text-neutral-800 dark:text-neutral-200 leading-relaxed">
                {service.forWho}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">Ce que vous recevez</p>
              <p className="text-base text-neutral-800 dark:text-neutral-200 leading-relaxed">
                {service.receive}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">Modalité & suivi</p>
              <p className="text-base text-neutral-800 dark:text-neutral-200 leading-relaxed">
                Échange par WhatsApp ou par e-mail, selon votre choix. Après la séance, le suivi client se fait sur WhatsApp.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 sticky top-24">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">Réserver cette {isConsultation ? 'consultation' : 'prestation'}</p>
              <p className="font-display text-2xl text-neutral-950 dark:text-white mb-2">{service.priceEur} €</p>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-6">{service.durationLabel} · Confirmation par e-mail / WhatsApp</p>

              <div className="flex flex-col gap-3">
                <Link
                  to={`/?service=${encodeURIComponent(service.id)}#rendez-vous`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                >
                  <span>Réserver cette {isConsultation ? 'consultation' : 'prestation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Poser une question sur WhatsApp</span>
                </a>
              </div>

              <p className="mt-6 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Consultations réservées aux personnes majeures. La voyance ne se substitue pas à un avis médical, juridique, financier ou psychologique.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
