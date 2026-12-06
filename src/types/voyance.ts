export const ADMIN_EMAIL = 'djenontinmarlet2@gmail.com';

export const LIMITS = {
  DISPLAY_NAME_MAX: 100,
  PHONE_MAX: 30,
  NOTES_MAX: 1000,
  SUBJECT_MAX: 160,
  MESSAGE_MAX: 2000,
  PREVIEW_MAX: 180,
} as const;

export type ServiceId =
  | 'consultation-15'
  | 'consultation-30'
  | 'retour-affection'
  | 'abondance-financiere'
  | 'clientele-commerce'
  | 'promotion-service'
  | 'deblocage'
  | 'contact-defunt'
  | 'prise-en-charge-mois';

export type OfferingCategory = 'consultation' | 'prestation';

export type ConsultationFormat = 'visioconference' | 'telephone' | 'cabinet';

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export interface ServiceOption {
  id: ServiceId;
  category: OfferingCategory;
  index: string;
  title: string;
  durationLabel: string;
  durationMinutes: number;
  priceEur: number;
  summary: string;
}

export const CONSULTATIONS: ServiceOption[] = [
  {
    id: 'consultation-15',
    category: 'consultation',
    index: '01',
    title: 'Consultation 00 à 15 min',
    durationLabel: '00 à 15 min',
    durationMinutes: 15,
    priceEur: 50,
    summary: 'Réponse directe et ciblée sur une question précise.',
  },
  {
    id: 'consultation-30',
    category: 'consultation',
    index: '02',
    title: 'Consultation 15 à 30 min',
    durationLabel: '15 à 30 min',
    durationMinutes: 30,
    priceEur: 100,
    summary: 'Lecture approfondie d’une situation affective, professionnelle ou familiale.',
  },
];

export const PRESTATIONS: ServiceOption[] = [
  {
    id: 'retour-affection',
    category: 'prestation',
    index: '01',
    title: 'Retour d’affection',
    durationLabel: 'Travail ciblé & suivi',
    durationMinutes: 45,
    priceEur: 200,
    summary: 'Accompagnement dédié à l’apaisement des liens et au rapprochement affectif.',
  },
  {
    id: 'abondance-financiere',
    category: 'prestation',
    index: '02',
    title: 'Abondance financière',
    durationLabel: 'Travail ciblé & suivi',
    durationMinutes: 45,
    priceEur: 350,
    summary: 'Harmonisation des énergies liées à la stabilité matérielle et aux projets.',
  },
  {
    id: 'clientele-commerce',
    category: 'prestation',
    index: '03',
    title: 'Clientèle commerce',
    durationLabel: 'Travail dédié activité',
    durationMinutes: 45,
    priceEur: 250,
    summary: 'Soutien énergétique pour dynamiser l’attractivité et la fluidité d’un commerce.',
  },
  {
    id: 'promotion-service',
    category: 'prestation',
    index: '04',
    title: 'Promotion au service',
    durationLabel: 'Travail ciblé carrière',
    durationMinutes: 60,
    priceEur: 500,
    summary: 'Accompagnement professionnel orienté vers l’évolution de poste et la reconnaissance.',
  },
  {
    id: 'deblocage',
    category: 'prestation',
    index: '05',
    title: 'Déblocage',
    durationLabel: 'Séance complète',
    durationMinutes: 45,
    priceEur: 150,
    summary: 'Levée des freins et éclaircissement face à une situation qui stagne.',
  },
  {
    id: 'contact-defunt',
    category: 'prestation',
    index: '06',
    title: 'Contact défunt',
    durationLabel: 'Séance dédiée',
    durationMinutes: 45,
    priceEur: 280,
    summary: 'Temps de recueillement et de transmission médiumnique dans le respect et la douceur.',
  },
  {
    id: 'prise-en-charge-mois',
    category: 'prestation',
    index: '07',
    title: 'Prise en charge spirituelle (1 mois)',
    durationLabel: 'Accompagnement 1 mois',
    durationMinutes: 60,
    priceEur: 1000,
    summary: 'Suivi spirituel complet, protection et échanges réguliers tout au long du mois.',
  },
];

export const SERVICES: ServiceOption[] = [...CONSULTATIONS, ...PRESTATIONS];

export const FORMAT_LABELS: Record<
  ConsultationFormat,
  { label: string; detail: string }
> = {
  visioconference: {
    label: 'Visioconférence',
    detail: 'Lien privé envoyé avant séance',
  },
  telephone: {
    label: 'Téléphone',
    detail: 'Appel direct à l’heure convenue',
  },
  cabinet: {
    label: 'Cabinet Paris',
    detail: 'Paris 6e · Saint-Germain',
  },
};

export const TIME_SLOTS = [
  '09:30',
  '11:00',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
] as const;

export interface AppointmentRecord {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceId: ServiceId;
  serviceTitle: string;
  durationMinutes: number;
  priceEur: number;
  format: ConsultationFormat;
  date: string;
  time: string;
  slotKey: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface BookedSlotRecord {
  date: string;
  time: string;
  appointmentId: string;
  createdAt: unknown;
}

export interface ThreadRecord {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  subject: string;
  lastMessagePreview: string;
  lastMessageSenderRole: 'client' | 'practitioner';
  status: 'open' | 'archived';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface MessageRecord {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: 'client' | 'practitioner';
  body: string;
  createdAt: unknown;
}

export function buildSlotKey(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}
