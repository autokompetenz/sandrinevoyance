import { Link, useLocation } from 'react-router-dom';
import { Check, Download, MessageCircle } from 'lucide-react';
import { ConsultationFormat, FORMAT_LABELS } from '../types/voyance';

const WHATSAPP_NUMBER = '33788223077';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

type Receipt = {
  id: string;
  clientName: string;
  clientEmail: string;
  serviceTitle: string;
  durationMinutes: number;
  priceEur: number;
  format: ConsultationFormat;
  date: string;
  time: string;
  emailSent: boolean;
};

function formatFrenchDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

function downloadIcsFile(appt: Receipt) {
  const [y, m, d] = appt.date.split('-').map(Number);
  const [hh, mm] = appt.time.split(':').map(Number);
  const start = new Date(y, m - 1, d, hh, mm, 0);
  const end = new Date(start.getTime() + appt.durationMinutes * 60 * 1000);

  const toIcsStamp = (dt: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
  };

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sandrine Voyance//sandrinevoyance.com//FR',
    'BEGIN:VEVENT',
    `UID:${appt.id}@sandrinevoyance.com`,
    `DTSTART:${toIcsStamp(start)}`,
    `DTEND:${toIcsStamp(end)}`,
    `SUMMARY:${appt.serviceTitle} — Sandrine Voyance`,
    `DESCRIPTION:Consultation (${FORMAT_LABELS[appt.format].label}) sur sandrinevoyance.com`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `rendez-vous-sandrine-${appt.date}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function buildWhatsAppBookingUrl(receipt: Receipt): string {
  const message = [
    'Bonjour Sandrine, je confirme ma demande de rendez-vous.',
    '',
    `Nom : ${receipt.clientName}`,
    `Prestation : ${receipt.serviceTitle} (${receipt.durationMinutes} min · ${receipt.priceEur} €)`,
    `Date : ${formatFrenchDate(receipt.date)} à ${receipt.time}`,
    `Modalité : ${FORMAT_LABELS[receipt.format].label}`,
    `Référence : ${receipt.id}`,
  ].join('\n');
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export function ConfirmationPage() {
  const location = useLocation();
  const receipt = (location.state as { receipt?: Receipt } | null)?.receipt;

  if (!receipt) {
    return (
      <main className="min-h-[60vh] bg-white dark:bg-neutral-950">
        <div className="max-w-3xl mx-auto px-6 py-20">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">Confirmation</p>
          <h1 className="font-display text-3xl text-neutral-950 dark:text-white mb-4">Aucune demande à afficher</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-6">
            Cette page s’affiche après l’envoi d’une demande de rendez-vous.
          </p>
          <Link to="/#rendez-vous" className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-black text-white dark:bg-white dark:text-black">
            Prendre rendez-vous
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white dark:bg-neutral-950 transition-colors">
      <section className="py-16 md:py-24 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-start gap-3 pb-6 border-b border-neutral-200 dark:border-neutral-800 mb-8">
            <div className="w-10 h-10 bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                Demande de rendez-vous enregistrée
              </p>
              <h1 className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight">
                Merci {receipt.clientName}, votre demande est bien reçue.
              </h1>
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800 text-sm mb-6">
              <div className="py-3 flex justify-between gap-4">
                <span className="text-neutral-500 dark:text-neutral-400">Référence</span>
                <span className="font-medium text-neutral-950 dark:text-white text-right tabular-nums">{receipt.id}</span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-neutral-500 dark:text-neutral-400">Consultation</span>
                <span className="font-medium text-neutral-950 dark:text-white text-right">
                  {receipt.serviceTitle} ({receipt.durationMinutes} min · {receipt.priceEur} €)
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-neutral-500 dark:text-neutral-400">Date &amp; heure</span>
                <span className="font-medium text-neutral-950 dark:text-white tabular-nums text-right capitalize">
                  {formatFrenchDate(receipt.date)} à {receipt.time}
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-neutral-500 dark:text-neutral-400">Modalité</span>
                <span className="text-neutral-950 dark:text-white text-right">
                  {FORMAT_LABELS[receipt.format].label}
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-neutral-500 dark:text-neutral-400">E-mail</span>
                <span className="text-neutral-950 dark:text-white text-right">{receipt.clientEmail}</span>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              {receipt.emailSent ? (
                <p className="text-neutral-950 dark:text-white">
                  Un e-mail récapitulatif vient d’être envoyé à <strong>{receipt.clientEmail}</strong>.
                </p>
              ) : (
                <p>
                  Votre demande est enregistrée. Pour confirmer rapidement ou assurer votre suivi client, contactez Sandrine sur WhatsApp.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={buildWhatsAppBookingUrl(receipt)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Confirmer sur WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => downloadIcsFile(receipt)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ajouter à mon agenda (.ics)</span>
              </button>
              <Link
                to="/#rendez-vous"
                className="px-5 py-2.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
              >
                Prendre un autre rendez-vous
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
