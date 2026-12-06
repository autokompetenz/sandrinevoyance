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

export type ConsultationFormat = 'whatsapp' | 'mail';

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
  forWho: string;
  receive: string;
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
    forWho: 'Pour une question claire (amour, travail, décision) qui demande une réponse rapide.',
    receive: 'Une lecture intuitive ciblée + un conseil concret pour avancer.',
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
    forWho: 'Pour faire le point sur une situation plus complexe ou plusieurs questions.',
    receive: 'Une lecture approfondie, des repères de temps et des pistes d’action.',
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
    forWho: 'Pour une relation marquée par la distance, la rupture ou les incompréhensions.',
    receive: 'Un temps d’écoute, un travail énergétique ciblé et un suivi via WhatsApp/e-mail.',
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
    forWho: 'Pour débloquer une période de stagnation matérielle ou relancer vos projets.',
    receive: 'Un accompagnement ciblé, des conseils d’alignement et un point de suivi.',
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
    forWho: 'Pour les commerçants/indépendants souhaitant dynamiser leur activité.',
    receive: 'Un travail dédié à l’activité + recommandations pratiques et suivi.',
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
    forWho: 'Pour une évolution professionnelle, une promotion ou une reconnaissance attendue.',
    receive: 'Une séance approfondie orientée carrière + axes d’action et suivi.',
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
    forWho: 'Quand une situation semble bloquée malgré vos efforts.',
    receive: 'Un éclaircissement des freins et des repères pour repartir plus sereinement.',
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
    forWho: 'Pour un besoin d’apaisement, de recueillement ou de message symbolique.',
    receive: 'Une séance menée avec respect et douceur, dans un cadre confidentiel.',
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
    forWho: 'Pour un accompagnement suivi sur une période importante (1 mois).',
    receive: 'Un cadre de suivi sur 1 mois avec échanges réguliers par WhatsApp/e-mail.',
  },
];

export const SERVICES: ServiceOption[] = [...CONSULTATIONS, ...PRESTATIONS];

export const FORMAT_LABELS: Record<
  ConsultationFormat,
  { label: string; detail: string }
> = {
  whatsapp: {
    label: 'WhatsApp',
    detail: 'Échange direct sur WhatsApp',
  },
  mail: {
    label: 'E-mail',
    detail: 'Réponse et suivi par e-mail',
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
