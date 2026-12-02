'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AdminData,
  AdminSettings,
  Certification,
  CertificationInput,
  Profile,
  Resource,
  ResourceInput,
} from './types';

const STORAGE_KEY = 'biba-admin-demo-v1';
const AUTH_KEY = 'biba-admin-demo-auth';

const seedData: AdminData = {
  resources: [
    {
      id: 'res-demo-1',
      title: 'Support — Les bases de la communication digitale',
      description:
        'Exemple de support de cours pour structurer une stratégie de contenu et définir ses cibles.',
      kind: 'file',
      module: 'Communication digitale',
      theme: 'Stratégie de contenu',
      skill: 'Communication digitale',
      url: '',
      fileName: 'support-communication-digitale.pdf',
      fileSize: 2_457_600,
      published: true,
      createdAt: '2026-02-18T10:00:00.000Z',
    },
    {
      id: 'res-demo-2',
      title: 'Modèle — Charte graphique',
      description:
        'Exemple de trame pour poser les couleurs, typographies et règles d’usage d’une identité visuelle.',
      kind: 'file',
      module: 'Design graphique',
      theme: 'Identité visuelle',
      skill: 'Design graphique',
      url: '',
      fileName: 'modele-charte-graphique.pdf',
      fileSize: 1_126_400,
      published: true,
      createdAt: '2026-02-12T09:30:00.000Z',
    },
    {
      id: 'res-demo-3',
      title: 'Tutoriel — Montage vidéo sur CapCut',
      description:
        'Exemple de ressource externe pour apprendre les bases du montage et des transitions.',
      kind: 'link',
      module: 'Audiovisuel',
      theme: 'Montage vidéo',
      skill: 'Audiovisuel',
      url: 'https://www.youtube.com/results?search_query=capcut+tutoriel',
      fileName: '',
      fileSize: 0,
      published: true,
      createdAt: '2026-02-05T14:15:00.000Z',
    },
    {
      id: 'res-demo-4',
      title: 'Ressources Canva pour débutants',
      description:
        'Exemple de lien vers des cours et modèles pour prendre en main Canva.',
      kind: 'link',
      module: 'Design graphique',
      theme: 'Outils',
      skill: 'Création de contenus',
      url: 'https://www.canva.com/design-school/',
      fileName: '',
      fileSize: 0,
      published: false,
      createdAt: '2026-01-28T11:45:00.000Z',
    },
  ],
  certifications: [
    {
      id: 'cert-demo-1',
      title: 'Exemple — Certification en communication digitale',
      issuer: 'Organisme de formation',
      obtainedOn: '2025-06-15',
      verificationUrl: 'https://example.com/verification',
      fileName: 'attestation-communication-digitale.pdf',
      fileSize: 845_000,
      visible: false,
      createdAt: '2026-02-20T08:20:00.000Z',
    },
  ],
  profile: {
    status: 'none',
    statusDetail: '',
  },
  settings: {
    maintenance: false,
    message:
      'Le portfolio est en cours de mise à jour. Revenez très bientôt pour découvrir les nouveautés.',
    updatedAt: '2026-02-01T08:00:00.000Z',
  },
};

type AdminDataContextValue = {
  data: AdminData;
  ready: boolean;
  addResource: (input: ResourceInput) => void;
  updateResource: (id: string, input: ResourceInput) => void;
  deleteResource: (id: string) => void;
  toggleResource: (id: string) => void;
  addCertification: (input: CertificationInput) => void;
  updateCertification: (id: string, input: CertificationInput) => void;
  deleteCertification: (id: string) => void;
  toggleCertification: (id: string) => void;
  updateProfile: (profile: Profile) => void;
  updateSettings: (settings: Pick<AdminSettings, 'maintenance' | 'message'>) => void;
  resetDemo: () => void;
};

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData>(seedData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<AdminData>;
        setData({
          resources: parsed.resources ?? seedData.resources,
          certifications: parsed.certifications ?? seedData.certifications,
          profile: parsed.profile ?? seedData.profile,
          settings: parsed.settings ?? seedData.settings,
        });
      }
    } catch {
      setData(seedData);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Interface de démonstration : stockage local indisponible.
    }
  }, [data, ready]);

  const addResource = useCallback((input: ResourceInput) => {
    const resource: Resource = {
      ...input,
      id: createId(),
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({
      ...current,
      resources: [resource, ...current.resources],
    }));
  }, []);

  const updateResource = useCallback((id: string, input: ResourceInput) => {
    setData((current) => ({
      ...current,
      resources: current.resources.map((resource) =>
        resource.id === id ? { ...resource, ...input } : resource,
      ),
    }));
  }, []);

  const deleteResource = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      resources: current.resources.filter((resource) => resource.id !== id),
    }));
  }, []);

  const toggleResource = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      resources: current.resources.map((resource) =>
        resource.id === id
          ? { ...resource, published: !resource.published }
          : resource,
      ),
    }));
  }, []);

  const addCertification = useCallback((input: CertificationInput) => {
    const certification: Certification = {
      ...input,
      id: createId(),
      createdAt: new Date().toISOString(),
    };
    setData((current) => ({
      ...current,
      certifications: [certification, ...current.certifications],
    }));
  }, []);

  const updateCertification = useCallback(
    (id: string, input: CertificationInput) => {
      setData((current) => ({
        ...current,
        certifications: current.certifications.map((certification) =>
          certification.id === id
            ? { ...certification, ...input }
            : certification,
        ),
      }));
    },
    [],
  );

  const deleteCertification = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      certifications: current.certifications.filter(
        (certification) => certification.id !== id,
      ),
    }));
  }, []);

  const toggleCertification = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      certifications: current.certifications.map((certification) =>
        certification.id === id
          ? { ...certification, visible: !certification.visible }
          : certification,
      ),
    }));
  }, []);

  const updateProfile = useCallback((profile: Profile) => {
    setData((current) => ({ ...current, profile }));
  }, []);

  const updateSettings = useCallback(
    (settings: Pick<AdminSettings, 'maintenance' | 'message'>) => {
      setData((current) => ({
        ...current,
        settings: {
          ...settings,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [],
  );

  const resetDemo = useCallback(() => {
    setData(seedData);
  }, []);

  const value = useMemo<AdminDataContextValue>(
    () => ({
      data,
      ready,
      addResource,
      updateResource,
      deleteResource,
      toggleResource,
      addCertification,
      updateCertification,
      deleteCertification,
      toggleCertification,
      updateProfile,
      updateSettings,
      resetDemo,
    }),
    [
      data,
      ready,
      addResource,
      updateResource,
      deleteResource,
      toggleResource,
      addCertification,
      updateCertification,
      deleteCertification,
      toggleCertification,
      updateProfile,
      updateSettings,
      resetDemo,
    ],
  );

  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData doit être utilisé dans AdminDataProvider.');
  }
  return context;
}

export const adminAuth = {
  isSignedIn: () =>
    typeof window !== 'undefined' &&
    window.localStorage.getItem(AUTH_KEY) === '1',
  signIn: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(AUTH_KEY, '1');
    }
  },
  signOut: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_KEY);
    }
  },
};
