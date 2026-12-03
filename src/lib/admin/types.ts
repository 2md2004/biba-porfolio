export type ResourceKind = 'file' | 'link';

export type Resource = {
  id: string;
  title: string;
  description: string;
  kind: ResourceKind;
  module: string;
  theme: string;
  skill: string;
  url: string;
  fileName: string;
  fileSize: number;
  published: boolean;
  createdAt: string;
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  obtainedOn: string;
  verificationUrl: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  visible: boolean;
  createdAt: string;
};

export type EmploymentStatus = 'none' | 'poste' | 'stage' | 'disponible' | 'freelance';

export type Profile = {
  status: EmploymentStatus;
  statusDetail: string;
  heroPhotoUrl: string;
};

export type AdminSettings = {
  maintenance: boolean;
  message: string;
  updatedAt: string;
};

export type AdminData = {
  resources: Resource[];
  certifications: Certification[];
  profile: Profile;
  settings: AdminSettings;
};

export type ResourceInput = Omit<Resource, 'id' | 'createdAt'>;
export type CertificationInput = Omit<Certification, 'id' | 'createdAt'>;

export type StatusOption = {
  value: EmploymentStatus;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  color: string;
  dot: string;
};

export const statusOptions: StatusOption[] = [
  {
    value: 'poste',
    label: 'En poste',
    shortLabel: 'En poste',
    description: 'Affiche un badge « En poste » sur le portfolio.',
    icon: 'solar:case-minimalistic-linear',
    color: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  {
    value: 'stage',
    label: 'En stage',
    shortLabel: 'En stage',
    description: 'Affiche un badge « En stage » sur le portfolio.',
    icon: 'solar:notebook-linear',
    color: 'border-sky-200 bg-sky-50 text-sky-700',
    dot: 'bg-sky-500',
  },
  {
    value: 'disponible',
    label: 'Disponible',
    shortLabel: 'Disponible',
    description: 'Indique que tu es ouverte aux opportunités.',
    icon: 'solar:check-circle-linear',
    color: 'border-teal-200 bg-teal-50 text-teal-700',
    dot: 'bg-teal-500',
  },
  {
    value: 'freelance',
    label: 'Disponible en freelance',
    shortLabel: 'Freelance',
    description: 'Affiche un badge « Freelance » pour les missions.',
    icon: 'solar:laptop-minimalistic-linear',
    color: 'border-violet-200 bg-violet-50 text-violet-700',
    dot: 'bg-violet-500',
  },
  {
    value: 'none',
    label: 'Aucun badge',
    shortLabel: 'Aucun badge',
    description: 'Le portfolio n’affiche aucun statut.',
    icon: 'solar:eye-closed-linear',
    color: 'border-slate-200 bg-slate-50 text-slate-500',
    dot: 'bg-slate-400',
  },
];

export const getStatusOption = (status: EmploymentStatus) =>
  statusOptions.find((option) => option.value === status) ?? statusOptions[4];
