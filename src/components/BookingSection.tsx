import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Download,
  Mail,
  MessageCircle,
} from 'lucide-react';
import {
  CONSULTATIONS,
  ConsultationFormat,
  FORMAT_LABELS,
  generateId,
  LIMITS,
  OfferingCategory,
  PRESTATIONS,
  ServiceId,
  SERVICES,
  TIME_SLOTS,
} from '../types/voyance';

interface BookingSectionProps {
  selectedServiceId: ServiceId;
  onSelectServiceId: (id: ServiceId) => void;
}

const WHATSAPP_NUMBER = '33788223077';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

function buildWhatsAppBookingUrl(receipt: ConfirmedReceipt): string {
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

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const MIN_BOOKING_DATE = '2026-12-01';

function getDefaultBookingDate(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayIso = `${yyyy}-${mm}-${dd}`;
  return todayIso < MIN_BOOKING_DATE ? MIN_BOOKING_DATE : todayIso;
}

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

function isSlotInPast(isoDate: string, timeStr: string): boolean {
  const now = new Date();
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const slotDate = new Date(y, m - 1, d, hh, mm, 0, 0);
  return slotDate.getTime() <= now.getTime() + 15 * 60 * 1000;
}

function downloadIcsFile(appt: {
  id: string;
  serviceTitle: string;
  durationMinutes: number;
  format: ConsultationFormat;
  date: string;
  time: string;
}) {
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

interface ConfirmedReceipt {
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
}

export function BookingSection({
  selectedServiceId,
  onSelectServiceId,
}: BookingSectionProps) {
  const [selectedDate, setSelectedDate] = useState<string>(getDefaultBookingDate());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [customTime, setCustomTime] = useState('');
  const [selectedFormat, setSelectedFormat] =
    useState<ConsultationFormat>('whatsapp');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<ConfirmedReceipt | null>(null);

  const selectedService =
    SERVICES.find((s) => s.id === selectedServiceId) || SERVICES[0];

  const [activeCategory, setActiveCategory] = useState<OfferingCategory>(
    selectedService.category
  );

  useEffect(() => {
    setActiveCategory(selectedService.category);
  }, [selectedService.category]);

  const visibleServices =
    activeCategory === 'consultation' ? CONSULTATIONS : PRESTATIONS;

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedDate || selectedDate < MIN_BOOKING_DATE) {
      setErrorMessage('Veuillez choisir une date à partir du mois de décembre.');
      return;
    }

    const effectiveTime = customTime || selectedTime;
    if (!effectiveTime) {
      setErrorMessage('Veuillez sélectionner un horaire ou indiquer une préférence horaire.');
      return;
    }

    if (isSlotInPast(selectedDate, effectiveTime)) {
      setErrorMessage(
        'Ce créneau est dépassé. Merci d’en choisir un autre.'
      );
      return;
    }

    const safeName = clientName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX);
    const safeEmail = clientEmail.trim().slice(0, 150);
    const safePhone = clientPhone.trim().slice(0, LIMITS.PHONE_MAX);
    const safeNotes = notes.trim().slice(0, LIMITS.NOTES_MAX);

    if (!safeName) {
      setErrorMessage('Veuillez renseigner votre nom et prénom.');
      return;
    }

    if (!EMAIL_PATTERN.test(safeEmail)) {
      setErrorMessage(
        'Veuillez saisir une adresse e-mail valide pour recevoir votre confirmation.'
      );
      return;
    }

    const appointmentId = generateId('appt');

    setSubmitting(true);
    try {
      let emailSent = false;
      try {
        const res = await fetch('/api/send-booking-confirmation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appointmentId,
            clientName: safeName,
            clientEmail: safeEmail,
            clientPhone: safePhone,
            serviceTitle: selectedService.title,
            durationMinutes: selectedService.durationMinutes,
            priceEur: selectedService.priceEur,
            format: selectedFormat,
            date: selectedDate,
            time: effectiveTime,
            notes: safeNotes,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { sent?: boolean };
          emailSent = Boolean(data.sent);
        }
      } catch (emailErr) {
        console.error('Envoi e-mail de confirmation différé:', emailErr);
      }

      setConfirmedReceipt({
        id: appointmentId,
        clientName: safeName,
        clientEmail: safeEmail,
        serviceTitle: selectedService.title,
        durationMinutes: selectedService.durationMinutes,
        priceEur: selectedService.priceEur,
        format: selectedFormat,
        date: selectedDate,
        time: effectiveTime,
        emailSent,
      });

      setSelectedTime(null);
      setCustomTime('');
      setNotes('');
    } catch {
      setErrorMessage('Erreur lors de l’enregistrement du rendez-vous. Veuillez réessayer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="rendez-vous"
      className="py-20 md:py-24 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 transition-colors"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Prise de rendez-vous · sandrinevoyance.com
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Réserver une consultation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-black dark:text-white" />
              <span>Confirmation par e-mail</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
            {confirmedReceipt ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3 pb-6 border-b border-neutral-200 dark:border-neutral-800">
                  <div className="w-9 h-9 bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                      Demande de rendez-vous enregistrée
                    </p>
                    <h3 className="font-display text-3xl text-neutral-950 dark:text-white">
                      Merci {confirmedReceipt.clientName}, votre créneau est réservé.
                    </h3>
                  </div>
                </div>

                <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-b border-neutral-200 dark:border-neutral-800 text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-neutral-500 dark:text-neutral-400">Consultation</span>
                    <span className="font-medium text-neutral-950 dark:text-white text-right">
                      {confirmedReceipt.serviceTitle} ({confirmedReceipt.durationMinutes} min · {confirmedReceipt.priceEur} €)
                    </span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-neutral-500 dark:text-neutral-400">Date &amp; heure</span>
                    <span className="font-medium text-neutral-950 dark:text-white tabular-nums text-right capitalize">
                      {formatFrenchDate(confirmedReceipt.date)} à {confirmedReceipt.time}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-neutral-500 dark:text-neutral-400">Modalité</span>
                    <span className="text-neutral-950 dark:text-white text-right">
                      {FORMAT_LABELS[confirmedReceipt.format].label}
                    </span>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <span className="text-neutral-500 dark:text-neutral-400">E-mail</span>
                    <span className="text-neutral-950 dark:text-white text-right">
                      {confirmedReceipt.clientEmail}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {confirmedReceipt.emailSent ? (
                    <p className="text-neutral-950 dark:text-white">
                      Un e-mail récapitulatif vient d’être envoyé à <strong>{confirmedReceipt.clientEmail}</strong>.
                    </p>
                  ) : (
                    <p>
                      Votre demande est enregistrée. Pour confirmer rapidement ou assurer votre suivi client, contactez Sandrine sur WhatsApp.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href={buildWhatsAppBookingUrl(confirmedReceipt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Confirmer sur WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(confirmedReceipt)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ajouter à mon agenda (.ics)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmedReceipt(null)}
                    className="px-5 py-2.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
                  >
                    Prendre un autre rendez-vous
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-8">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="text-xs font-medium text-neutral-950 dark:text-white">
                      01. Choisir une consultation ou prestation
                    </label>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                      {selectedService.durationLabel} · {selectedService.priceEur} €
                    </span>
                  </div>

                  <div className="inline-flex items-center p-1 bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('consultation');
                        if (selectedService.category !== 'consultation') {
                          onSelectServiceId(CONSULTATIONS[0].id);
                        }
                      }}
                      className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeCategory === 'consultation'
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Consultations ({CONSULTATIONS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('prestation');
                        if (selectedService.category !== 'prestation') {
                          onSelectServiceId(PRESTATIONS[0].id);
                        }
                      }}
                      className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        activeCategory === 'prestation'
                          ? 'bg-black text-white dark:bg-white dark:text-black'
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                      }`}
                    >
                      Les prestations ({PRESTATIONS.length})
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleServices.map((srv) => {
                      const active = srv.id === selectedServiceId;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => onSelectServiceId(srv.id)}
                          className={`text-left p-4 border transition-colors duration-150 ${
                            active
                              ? 'border-black dark:border-white bg-neutral-100 dark:bg-neutral-800'
                              : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 bg-white dark:bg-neutral-950'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2 mb-1">
                            <span className="text-sm font-medium text-neutral-950 dark:text-white truncate">
                              {srv.index}. {srv.title}
                            </span>
                            <span className="text-xs font-medium text-neutral-950 dark:text-white tabular-nums shrink-0">
                              {srv.priceEur} €
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                            {srv.durationLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-medium text-neutral-950 dark:text-white">
                    02. Modalité d’échange
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(FORMAT_LABELS) as ConsultationFormat[]).map((fmt) => {
                      const active = selectedFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setSelectedFormat(fmt)}
                          className={`text-left p-3.5 border transition-colors duration-150 ${
                            active
                              ? 'border-black dark:border-white bg-neutral-100 dark:bg-neutral-800'
                              : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 bg-white dark:bg-neutral-950'
                          }`}
                        >
                          <p className="text-sm font-medium text-neutral-950 dark:text-white whitespace-nowrap">
                            {FORMAT_LABELS[fmt].label}
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                            {FORMAT_LABELS[fmt].detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-neutral-950 dark:text-white inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
                      <span>03. Choisir une date et un créneau</span>
                    </label>
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 capitalize">
                      {formatFrenchDate(selectedDate)}
                    </span>
                  </div>

                  <div className="max-w-xs">
                    <label htmlFor="booking-date" className="sr-only">Date souhaitée</label>
                    <input
                      id="booking-date"
                      type="date"
                      required
                      min={MIN_BOOKING_DATE}
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedTime(null);
                        setCustomTime('');
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                    />
                    <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      Choisissez la date de votre choix (à partir du mois de décembre).
                    </p>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Horaires disponibles (heure de Paris)</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {TIME_SLOTS.map((time) => {
                        const past = isSlotInPast(selectedDate, time);
                        const disabled = past;
                        const active = selectedTime === time && !disabled && !customTime;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              setSelectedTime(time);
                              setCustomTime('');
                            }}
                            className={`py-2 text-sm font-medium tabular-nums border transition-colors duration-150 ${
                              disabled
                                ? 'border-neutral-100 dark:border-neutral-900 text-neutral-300 dark:text-neutral-700 bg-neutral-50 dark:bg-neutral-950 cursor-not-allowed'
                                : active
                                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4 max-w-xs">
                      <label htmlFor="custom-time" className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Autre horaire souhaité <span className="text-neutral-400">(optionnel)</span>
                      </label>
                      <input
                        id="custom-time"
                        type="time"
                        value={customTime}
                        onChange={(e) => {
                          setCustomTime(e.target.value);
                          if (e.target.value) setSelectedTime(null);
                        }}
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                      />
                      <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                        Vous pouvez choisir un créneau proposé ou indiquer votre horaire préféré.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                  <label className="block text-xs font-medium text-neutral-950 dark:text-white">
                    04. Vos coordonnées
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="client-name" className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Nom et prénom
                      </label>
                      <input
                        id="client-name"
                        type="text"
                        required
                        autoComplete="name"
                        maxLength={LIMITS.DISPLAY_NAME_MAX}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Votre nom complet"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="client-email" className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Adresse e-mail
                      </label>
                      <input
                        id="client-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="vous@exemple.fr"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="client-phone" className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Téléphone <span className="text-neutral-400">(optionnel)</span>
                      </label>
                      <input
                        id="client-phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={LIMITS.PHONE_MAX}
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="+33 6 00 00 00 00"
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="client-notes" className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                        Intention / question <span className="text-neutral-400">(optionnel)</span>
                      </label>
                      <input
                        id="client-notes"
                        type="text"
                        maxLength={LIMITS.NOTES_MAX}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Quelques mots sur votre demande..."
                        className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-3 bg-white dark:bg-neutral-950 border border-red-300 dark:border-red-800 text-xs text-red-700 dark:text-red-400"
                  >
                    {errorMessage}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm">
                    Aucun paiement en ligne. La confirmation est envoyée par e-mail.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center px-7 py-3 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Confirmation en cours...' : 'Confirmer le rendez-vous'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
                Suivi client
              </p>
              <h3 className="font-display text-2xl text-neutral-950 dark:text-white mb-3">
                Une question avant ou après la séance ?
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-5">
                Pour votre suivi client, contactez Sandrine directement sur WhatsApp.
                C’est le canal le plus simple pour échanger rapidement.
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-neutral-950 dark:text-white underline underline-offset-4 decoration-neutral-400 dark:decoration-neutral-600 hover:decoration-black dark:hover:decoration-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Écrire sur WhatsApp (+33 7 88 22 30 77)</span>
              </a>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 bg-white dark:bg-neutral-950">
              <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
                Informations pratiques
              </p>
              <ul className="space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
                <li><span className="text-neutral-950 dark:text-white font-medium">Modalité :</span> échange par WhatsApp ou par e-mail, selon votre choix.</li>
                <li><span className="text-neutral-950 dark:text-white font-medium">Date :</span> vous pouvez choisir n’importe quelle date à partir du mois de décembre.</li>
                <li><span className="text-neutral-950 dark:text-white font-medium">Disponibilités :</span> créneaux proposés de 09:30 à 18:30 (heure de Paris), sous confirmation.</li>
                <li><span className="text-neutral-950 dark:text-white font-medium">Délai de réponse :</span> sous 24 heures ouvrées.</li>
                <li><span className="text-neutral-950 dark:text-white font-medium">Confidentialité :</span> vos échanges restent strictement privés.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
