import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Calendar,
  Check,
  Clock,
  Download,
  Lock,
  Mail,
  MessageSquare,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  AppointmentRecord,
  AppointmentStatus,
  BookedSlotRecord,
  buildSlotKey,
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
  onOpenMessagingWithSubject: (subject: string) => void;
}

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

function getUpcomingDays(count: number) {
  const days: { iso: string; weekday: string; dayNum: string; month: string }[] = [];
  const base = new Date();
  const weekdayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
  const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

  for (let i = 0; i < count; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    days.push({
      iso: `${yyyy}-${mm}-${dd}`,
      weekday: weekdayFmt.format(d).replace('.', ''),
      dayNum: dd,
      month: monthFmt.format(d).replace('.', ''),
    });
  }
  return days;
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

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; style: string }
> = {
  confirmed: {
    label: 'Confirmé',
    style: 'text-black dark:text-white',
  },
  completed: {
    label: 'Terminé',
    style: 'text-neutral-500 dark:text-neutral-400',
  },
  cancelled: {
    label: 'Annulé',
    style: 'text-red-700 dark:text-red-400',
  },
};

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
  onOpenMessagingWithSubject,
}: BookingSectionProps) {
  const { user, authReady, isAdmin, signingIn, authError, signInWithGoogle, signOut } =
    useAuth();

  const days = useMemo(() => getUpcomingDays(12), []);
  const [selectedDate, setSelectedDate] = useState<string>(days[0].iso);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] =
    useState<ConsultationFormat>('visioconference');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [bookedSlots, setBookedSlots] = useState<Record<string, BookedSlotRecord>>({});
  const [slotsLoading, setSlotsLoading] = useState(true);

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [apptsLoading, setApptsLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<ConfirmedReceipt | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !clientName) {
      setClientName(user.displayName.slice(0, LIMITS.DISPLAY_NAME_MAX));
    }
    if (user?.email && !clientEmail) {
      setClientEmail(user.email.slice(0, 150));
    }
  }, [user, clientName, clientEmail]);

  useEffect(() => {
    setSlotsLoading(true);
    const path = 'bookedSlots';
    const slotsQuery = query(
      collection(db, path),
      where('date', '==', selectedDate),
      limit(20)
    );

    const unsubscribe = onSnapshot(
      slotsQuery,
      (snapshot) => {
        const nextMap: Record<string, BookedSlotRecord> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as BookedSlotRecord;
          nextMap[docSnap.id] = data;
        });
        setBookedSlots(nextMap);
        setSlotsLoading(false);
      },
      (error) => {
        setSlotsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [selectedDate]);

  useEffect(() => {
    if (!authReady || !user) {
      setAppointments([]);
      return;
    }
    setApptsLoading(true);
    const path = 'appointments';
    const apptsQuery = isAdmin
      ? query(collection(db, path), orderBy('date', 'asc'), limit(50))
      : query(
          collection(db, path),
          where('clientId', '==', user.uid),
          limit(50)
        );

    const unsubscribe = onSnapshot(
      apptsQuery,
      (snapshot) => {
        const list: AppointmentRecord[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as AppointmentRecord);
        });
        list.sort((a, b) => {
          const cmpDate = a.date.localeCompare(b.date);
          if (cmpDate !== 0) return cmpDate;
          return a.time.localeCompare(b.time);
        });
        setAppointments(list);
        setApptsLoading(false);
      },
      (error) => {
        setApptsLoading(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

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

    if (!selectedTime) {
      setErrorMessage('Veuillez sélectionner un créneau horaire disponible.');
      return;
    }

    const slotKey = buildSlotKey(selectedDate, selectedTime);
    if (bookedSlots[slotKey] || isSlotInPast(selectedDate, selectedTime)) {
      setErrorMessage(
        'Ce créneau vient d’être réservé ou est dépassé. Merci d’en choisir un autre.'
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
    const clientId = user && user.emailVerified ? user.uid : 'guest';

    setSubmitting(true);
    try {
      const batch = writeBatch(db);
      const apptRef = doc(db, 'appointments', appointmentId);
      const slotRef = doc(db, 'bookedSlots', slotKey);

      batch.set(apptRef, {
        id: appointmentId,
        clientId,
        clientName: safeName,
        clientEmail: safeEmail,
        clientPhone: safePhone,
        serviceId: selectedService.id,
        serviceTitle: selectedService.title.slice(0, 120),
        durationMinutes: selectedService.durationMinutes,
        priceEur: selectedService.priceEur,
        format: selectedFormat,
        date: selectedDate,
        time: selectedTime,
        slotKey,
        notes: safeNotes,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(slotRef, {
        date: selectedDate,
        time: selectedTime,
        appointmentId,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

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
            time: selectedTime,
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
        time: selectedTime,
        emailSent,
      });

      setSelectedTime(null);
      setNotes('');
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission-denied') || msg.includes('already-exists')) {
        setErrorMessage(
          'Ce créneau n’est plus disponible. Veuillez sélectionner un autre horaire.'
        );
      } else {
        setErrorMessage('Erreur lors de l’enregistrement du rendez-vous. Veuillez réessayer.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    appt: AppointmentRecord,
    nextStatus: AppointmentStatus
  ) => {
    if (!user) return;
    setUpdatingId(appt.id);
    try {
      const batch = writeBatch(db);
      const apptRef = doc(db, 'appointments', appt.id);
      batch.update(apptRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'cancelled') {
        const slotRef = doc(db, 'bookedSlots', appt.slotKey);
        batch.delete(slotRef);
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${appt.id}`);
    } finally {
      setUpdatingId(null);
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
              Prise de rendez-vous sans compte · sandrinevoyance.com
            </p>
            <h2
              className="font-display text-3xl md:text-4xl text-neutral-950 dark:text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Réserver une consultation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
            {user ? (
              <>
                <span>
                  Espace connecté :{' '}
                  <strong className="font-medium text-neutral-950 dark:text-white">
                    {user.displayName || user.email}
                  </strong>
                  {isAdmin && (
                    <span className="text-neutral-950 dark:text-white"> · Agenda Sandrine</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="underline underline-offset-4 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-black dark:text-white" />
                <span>Confirmation immédiate par e-mail</span>
              </span>
            )}
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-8 p-4 bg-white dark:bg-neutral-900 border border-red-300 dark:border-red-800 text-sm text-red-700 dark:text-red-400"
          >
            {authError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Direct Booking Form or Instant Confirmation */}
          <div className="lg:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
            {confirmedReceipt ? (
              <div className="space-y-6">
                <div className="flex items-start gap-3 pb-6 border-b border-neutral-200 dark:border-neutral-800">
                  <div className="w-9 h-9 bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
                      Rendez-vous enregistré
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
                      {confirmedReceipt.serviceTitle} ({confirmedReceipt.durationMinutes} min ·{' '}
                      {confirmedReceipt.priceEur} €)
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
                    <span className="text-neutral-500 dark:text-neutral-400">E-mail de confirmation</span>
                    <span className="text-neutral-950 dark:text-white text-right">
                      {confirmedReceipt.clientEmail}
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {confirmedReceipt.emailSent ? (
                    <p className="text-neutral-950 dark:text-white">
                      Un e-mail récapitulatif vient d’être envoyé à{' '}
                      <strong>{confirmedReceipt.clientEmail}</strong>.
                    </p>
                  ) : (
                    <p>
                      Votre demande est enregistrée pour{' '}
                      <strong className="text-neutral-950 dark:text-white">
                        {confirmedReceipt.clientEmail}
                      </strong>
                      . Vous pouvez télécharger l’invitation calendrier ci-dessous
                      ou contacter Sandrine directement via la messagerie sécurisée.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(confirmedReceipt)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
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
                {/* 1. Service */}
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

                {/* 2. Format */}
                <div className="space-y-3">
                  <label className="block text-xs font-medium text-neutral-950 dark:text-white">
                    02. Modalité d’échange
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

                {/* 3. Date & Time Slots */}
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

                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {days.map((day) => {
                      const active = day.iso === selectedDate;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => {
                            setSelectedDate(day.iso);
                            setSelectedTime(null);
                          }}
                          className={`py-2.5 px-2 border text-center transition-colors duration-150 ${
                            active
                              ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                              : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white hover:border-neutral-400 dark:hover:border-neutral-500'
                          }`}
                        >
                          <span className="block text-[11px] opacity-75 capitalize">
                            {day.weekday}
                          </span>
                          <span className="block text-sm font-medium tabular-nums mt-0.5">
                            {day.dayNum} {day.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Horaires disponibles (heure de Paris)</span>
                      </span>
                      {slotsLoading && (
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          Vérification...
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {TIME_SLOTS.map((time) => {
                        const key = buildSlotKey(selectedDate, time);
                        const taken = Boolean(bookedSlots[key]);
                        const past = isSlotInPast(selectedDate, time);
                        const disabled = taken || past;
                        const active = selectedTime === time && !disabled;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={disabled}
                            onClick={() => setSelectedTime(time)}
                            className={`py-2.5 px-3 border text-center tabular-nums transition-colors duration-150 ${
                              disabled
                                ? 'border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 text-neutral-400 dark:text-neutral-600 cursor-not-allowed'
                                : active
                                ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                                : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white'
                            }`}
                          >
                            <span className="block text-sm font-medium">{time}</span>
                            <span className="block text-[10px] mt-0.5">
                              {taken ? 'Réservé' : past ? 'Passé' : 'Libre'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 4. Coordonnées & Intention */}
                <div className="space-y-4 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                  <p className="text-xs font-medium text-neutral-950 dark:text-white">
                    04. Vos coordonnées pour l’e-mail de confirmation
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-neutral-950 dark:text-white mb-1.5"
                      >
                        Nom et prénom *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        maxLength={LIMITS.DISPLAY_NAME_MAX}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Ex. Camille Laurent"
                        className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-xs font-medium text-neutral-950 dark:text-white mb-1.5"
                      >
                        Adresse e-mail *
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required
                        maxLength={150}
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="camille@exemple.fr"
                        className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-medium text-neutral-950 dark:text-white mb-1.5"
                    >
                      Téléphone (facultatif)
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      maxLength={LIMITS.PHONE_MAX}
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="Ex. 06 12 34 56 78"
                      className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="booking-notes"
                        className="block text-xs font-medium text-neutral-950 dark:text-white"
                      >
                        Votre question ou intention (facultatif)
                      </label>
                      <span className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {notes.length}/{LIMITS.NOTES_MAX}
                      </span>
                    </div>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      maxLength={LIMITS.NOTES_MAX}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Précisez brièvement votre situation ou vos attentes..."
                      className="w-full px-3.5 py-2.5 text-sm bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-white border border-neutral-300 dark:border-neutral-700 focus:border-black dark:focus:border-white focus:outline-none transition-colors resize-none"
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="p-4 border bg-neutral-50 dark:bg-neutral-950 border-red-300 dark:border-red-800 text-sm text-red-700 dark:text-red-400 flex items-start gap-2.5"
                  >
                    <X className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {selectedTime ? (
                      <span>
                        Sélection :{' '}
                        <strong className="text-neutral-950 dark:text-white">
                          {selectedService.title}
                        </strong>{' '}
                        · {selectedDate} à {selectedTime} ({selectedService.priceEur} €)
                      </span>
                    ) : (
                      <span>Sélectionnez un créneau horaire pour envoyer.</span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 text-sm font-medium bg-black text-white dark:bg-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {submitting
                      ? 'Envoi en cours...'
                      : 'Envoyer et confirmer le rendez-vous'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Client / Sandrine Appointments */}
          <div className="lg:col-span-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800 mb-6">
              <div>
                <h3 className="font-display text-2xl text-neutral-950 dark:text-white">
                  {isAdmin ? 'Agenda Sandrine' : 'Suivi client'}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  {isAdmin
                    ? 'Toutes les réservations reçues sur sandrinevoyance.com'
                    : 'Accédez à vos séances passées ou annulables'}
                </p>
              </div>
              {user && (
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums whitespace-nowrap">
                  {appointments.length} séance{appointments.length > 1 ? 's' : ''}
                </span>
              )}
            </div>

            {!user ? (
              <div className="py-8 space-y-4">
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  La prise de rendez-vous ci-contre est immédiate et sans
                  inscription. Si vous souhaitez consulter votre historique ou
                  modifier un créneau depuis votre compte, connectez-vous :
                </p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-950 dark:text-white hover:border-black dark:hover:border-white transition-colors whitespace-nowrap"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {signingIn
                      ? 'Connexion en cours...'
                      : 'Espace client & Praticienne'}
                  </span>
                </button>
              </div>
            ) : apptsLoading ? (
              <p className="py-8 text-sm text-neutral-500 dark:text-neutral-400">
                Chargement des rendez-vous...
              </p>
            ) : appointments.length === 0 ? (
              <p className="py-8 text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Aucun rendez-vous associé à ce compte pour le moment.
              </p>
            ) : (
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800 max-h-[540px] overflow-y-auto pr-1">
                {appointments.map((appt) => {
                  const statusMeta = STATUS_META[appt.status];
                  return (
                    <div key={appt.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <p className="text-sm font-medium text-neutral-950 dark:text-white">
                          {appt.serviceTitle}
                        </p>
                        <span
                          className={`text-xs font-medium whitespace-nowrap ${statusMeta.style}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums mb-1">
                        {formatFrenchDate(appt.date)} · {appt.time} ·{' '}
                        {FORMAT_LABELS[appt.format]?.label || appt.format} ·{' '}
                        {appt.priceEur} €
                      </p>

                      {isAdmin && (
                        <p className="text-xs text-neutral-950 dark:text-neutral-200 mb-1">
                          Client : {appt.clientName} ({appt.clientEmail}
                          {appt.clientPhone ? ` · ${appt.clientPhone}` : ''})
                        </p>
                      )}

                      {appt.notes && (
                        <p className="text-xs text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-950 p-2.5 mt-2 border border-neutral-200 dark:border-neutral-800">
                          {appt.notes}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenMessagingWithSubject(
                              `Séance du ${appt.date} à ${appt.time}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-950 dark:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>
                            {isAdmin ? 'Voir la messagerie' : 'Écrire à Sandrine'}
                          </span>
                        </button>

                        {appt.status === 'confirmed' && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => void handleUpdateStatus(appt, 'cancelled')}
                            className="text-xs text-red-700 dark:text-red-400 hover:underline underline-offset-4 disabled:opacity-50 whitespace-nowrap"
                          >
                            {updatingId === appt.id
                              ? 'Mise à jour...'
                              : 'Annuler le créneau'}
                          </button>
                        )}

                        {isAdmin && appt.status === 'confirmed' && (
                          <button
                            type="button"
                            disabled={updatingId === appt.id}
                            onClick={() => void handleUpdateStatus(appt, 'completed')}
                            className="text-xs text-neutral-950 dark:text-white hover:underline underline-offset-4 disabled:opacity-50 whitespace-nowrap"
                          >
                            Marquer terminé
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
