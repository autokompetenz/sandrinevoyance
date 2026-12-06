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
  | 'voyance-pure'
  | 'tarot-croise'
  | 'bilan-annuel'
  | 'suivi-ecrit';

export type ConsultationFormat = 'visioconference' | 'telephone' | 'cabinet';

export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled';

export interface ServiceOption {
  id: ServiceId;
  index: string;
  title: string;
  durationMinutes: number;
  priceEur: number;
  summary: string;
  details: string;
}

export const SERVICES: ServiceOption[] = [
  {
    id: 'voyance-pure',
    index: '01',
    title: 'Voyance Pure & Éclairage Direct',
    durationMinutes: 30,
    priceEur: 55,
    summary: 'Réponse claire et sans détour sur une situation précise.',
    details:
      'Idéal pour lever un doute affectif, professionnel ou décisionnel grâce à une lecture intuitive immédiate.',
  },
  {
    id: 'tarot-croise',
    index: '02',
    title: 'Tarot de Marseille & Croisée',
    durationMinutes: 45,
    priceEur: 75,
    summary: 'Exploration structurée des dynamiques à l’œuvre sur 6 mois.',
    details:
      'Un tirage approfondi croisant votre présent, les forces en présence et les leviers d’évolution concrets.',
  },
  {
    id: 'bilan-annuel',
    index: '03',
    title: 'Bilan Annuel & Orientation',
    durationMinutes: 60,
    priceEur: 95,
    summary: 'Panorama complet sur 12 mois, tous domaines confondus.',
    details:
      'Séance longue dédiée aux grandes transitions de vie, projets entrepreneuriaux, familiaux ou déménagements.',
  },
  {
    id: 'suivi-ecrit',
    index: '04',
    title: 'Suivi Écrit Confidentiel',
    durationMinutes: 30,
    priceEur: 35,
    summary: 'Compte-rendu détaillé transmis dans votre messagerie sécurisée.',
    details:
      'Formule asynchrone pour recevoir une analyse écrite approfondie et posée à relire à votre rythme.',
  },
];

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
