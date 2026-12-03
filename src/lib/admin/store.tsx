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
  EmploymentStatus,
  Profile,
  Resource,
  ResourceInput,
  ResourceKind,
} from './types';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { Database } from '@/lib/supabase/database.types';
import { removePortfolioFileIfUnreferenced } from './storage';

const emptyData: AdminData = {
  resources: [],
  certifications: [],
  profile: { status: 'none', statusDetail: '', heroPhotoUrl: '' },
  settings: {
    maintenance: false,
    message:
      'Le portfolio est en cours de mise à jour. Revenez très bientôt pour découvrir les nouveautés.',
    updatedAt: '',
  },
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedFileTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const employmentStatuses: EmploymentStatus[] = [
  'none',
  'poste',
  'stage',
  'disponible',
  'freelance',
];

type AdminDataContextValue = {
  data: AdminData;
  ready: boolean;
  error: string | null;
  addResource: (input: ResourceInput) => Promise<void>;
  updateResource: (id: string, input: ResourceInput) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;
  toggleResource: (id: string) => Promise<void>;
  addCertification: (input: CertificationInput) => Promise<void>;
  updateCertification: (id: string, input: CertificationInput) => Promise<void>;
  deleteCertification: (id: string) => Promise<void>;
  toggleCertification: (id: string) => Promise<void>;
  updateProfile: (
    profile: Pick<Profile, 'status' | 'statusDetail'>,
  ) => Promise<void>;
  updateHeroPhoto: (url: string) => Promise<void>;
  updateSettings: (
    settings: Pick<AdminSettings, 'maintenance' | 'message'>,
  ) => Promise<void>;
  uploadPortfolioFile: (
    file: File,
    folder: 'resources' | 'certifications' | 'projects' | 'profile',
  ) => Promise<{ url: string; fileName: string; fileSize: number }>;
  refresh: () => Promise<void>;
};

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

function throwOnError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function getErrorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : 'erreur inconnue';
}

function getEmploymentStatus(value: string): EmploymentStatus {
  const status = employmentStatuses.find((item) => item === value);
  if (status) return status;
  throw new Error(`Le statut de profil « ${value} » n’est pas reconnu.`);
}

function getResourceKind(value: string): ResourceKind {
  if (value === 'file' || value === 'link') return value;
  throw new Error(`Le type de ressource « ${value} » n’est pas reconnu.`);
}

async function loadAdminData(): Promise<AdminData> {
  const supabase = createSupabaseBrowserClient();
  const [resourcesResult, certificationsResult, profileResult] = await Promise.all([
    supabase.from('ressources').select('*').order('created_at', { ascending: false }),
    supabase
      .from('certifications')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('profil')
      .select('id,status,status_detail,hero_photo_url,maintenance,maintenance_message')
      .limit(1)
      .maybeSingle(),
  ]);

  throwOnError(resourcesResult.error);
  throwOnError(certificationsResult.error);
  throwOnError(profileResult.error);
  if (!resourcesResult.data || !certificationsResult.data) {
    throw new Error('Les tables ressources et certifications n’ont pas retourné de données.');
  }
  if (!profileResult.data) {
    throw new Error('Aucun profil n’a été trouvé dans la table profil.');
  }

  return {
    resources: resourcesResult.data.map(
      (row): Resource => ({
        id: row.id,
        title: row.title,
        description: row.description ?? '',
        kind: getResourceKind(row.kind),
        module: row.module ?? '',
        theme: row.theme ?? '',
        skill: row.skill ?? '',
        url: row.url ?? '',
        fileName: row.file_name ?? '',
        fileSize: Number(row.file_size),
        published: row.published,
        createdAt: row.created_at,
      }),
    ),
    certifications: certificationsResult.data.map(
      (row): Certification => ({
        id: row.id,
        title: row.title,
        issuer: row.issuer ?? '',
        obtainedOn: row.obtained_on ?? '',
        verificationUrl: row.verification_url ?? '',
        fileUrl: row.file_url ?? '',
        fileName: row.file_name ?? '',
        fileSize: Number(row.file_size),
        visible: row.visible,
        createdAt: row.created_at,
      }),
    ),
    profile: {
      status: getEmploymentStatus(profileResult.data.status),
      statusDetail: profileResult.data.status_detail,
      heroPhotoUrl: profileResult.data.hero_photo_url ?? '',
    },
    settings: {
      maintenance: profileResult.data.maintenance,
      message: profileResult.data.maintenance_message ?? '',
      updatedAt: '',
    },
  };
}

function resourceRow(input: ResourceInput) {
  return {
    title: input.title,
    description: input.description,
    kind: input.kind,
    module: input.module,
    theme: input.theme,
    skill: input.skill,
    url: input.url.trim(),
    file_name: input.kind === 'file' ? input.fileName : '',
    file_size: input.kind === 'file' ? input.fileSize : 0,
    published: input.published,
  };
}

function certificationRow(input: CertificationInput) {
  return {
    title: input.title,
    issuer: input.issuer,
    obtained_on: input.obtainedOn,
    verification_url: input.verificationUrl,
    file_url: input.fileUrl,
    file_name: input.fileName,
    file_size: input.fileSize,
    visible: input.visible,
  };
}

async function updateProfileRow(
  values: Database['public']['Tables']['profil']['Update'],
) {
  const supabase = createSupabaseBrowserClient();
  const { data: profile, error: profileError } = await supabase
    .from('profil')
    .select('id')
    .limit(1)
    .maybeSingle();
  throwOnError(profileError);
  if (!profile) throw new Error('Aucun profil n’a été trouvé dans la table profil.');

  return supabase.from('profil').update(values).eq('id', profile.id);
}

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData>(emptyData);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const nextData = await loadAdminData();
    setData(nextData);
    setError(null);
  }, []);

  useEffect(() => {
    let active = true;
    loadAdminData()
      .then((nextData) => {
        if (!active) return;
        setData(nextData);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error
            ? cause.message
            : 'Impossible de charger les données administratives.',
        );
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const mutate = useCallback(
    async (operation: () => PromiseLike<{ error: { message: string } | null }>) => {
      const { error: operationError } = await operation();
      throwOnError(operationError);
      await refresh();
    },
    [refresh],
  );

  const mutateAndCleanFile = useCallback(
    async (
      operation: () => PromiseLike<{ error: { message: string } | null }>,
      fileUrl: string | null | undefined,
      cleanupFailureMessage: string,
    ) => {
      let operationError: unknown = null;
      try {
        await mutate(operation);
      } catch (cause) {
        operationError = cause;
      }

      let cleanupError: unknown = null;
      if (fileUrl) {
        try {
          await removePortfolioFileIfUnreferenced(fileUrl);
        } catch (cause) {
          cleanupError = cause;
        }
      }

      if (operationError) {
        if (cleanupError) {
          throw new Error(
            `${getErrorMessage(operationError)} ${cleanupFailureMessage}: ${getErrorMessage(cleanupError)}`,
          );
        }
        throw operationError;
      }

      if (cleanupError) {
        throw new Error(
          `${cleanupFailureMessage}: ${getErrorMessage(cleanupError)}`,
        );
      }
    },
    [mutate],
  );

  const addResource = useCallback(
    (input: ResourceInput) =>
      mutate(() => createSupabaseBrowserClient().from('ressources').insert(resourceRow(input))),
    [mutate],
  );
  const updateResource = useCallback(
    (id: string, input: ResourceInput) => {
      const previous = data.resources.find((resource) => resource.id === id);
      return mutateAndCleanFile(
        () =>
          createSupabaseBrowserClient()
            .from('ressources')
            .update(resourceRow(input))
            .eq('id', id),
        previous?.url && previous.url !== input.url ? previous.url : null,
        'La ressource a été mise à jour, mais l’ancien fichier n’a pas pu être nettoyé',
      );
    },
    [data.resources, mutateAndCleanFile],
  );
  const deleteResource = useCallback(
    (id: string) => {
      const resource = data.resources.find((item) => item.id === id);
      return mutateAndCleanFile(
        () => createSupabaseBrowserClient().from('ressources').delete().eq('id', id),
        resource?.url,
        'La ressource a été supprimée, mais son fichier n’a pas pu être nettoyé',
      );
    },
    [data.resources, mutateAndCleanFile],
  );
  const toggleResource = useCallback(
    (id: string) => {
      const resource = data.resources.find((item) => item.id === id);
      if (!resource) return Promise.reject(new Error('Ressource introuvable.'));
      return mutate(() =>
        createSupabaseBrowserClient()
          .from('ressources')
          .update({ published: !resource.published })
          .eq('id', id),
      );
    },
    [data.resources, mutate],
  );

  const addCertification = useCallback(
    (input: CertificationInput) =>
      mutate(() =>
        createSupabaseBrowserClient()
          .from('certifications')
          .insert(certificationRow(input)),
      ),
    [mutate],
  );
  const updateCertification = useCallback(
    (id: string, input: CertificationInput) => {
      const previous = data.certifications.find(
        (certification) => certification.id === id,
      );
      return mutateAndCleanFile(
        () =>
          createSupabaseBrowserClient()
            .from('certifications')
            .update(certificationRow(input))
            .eq('id', id),
        previous?.fileUrl && previous.fileUrl !== input.fileUrl
          ? previous.fileUrl
          : null,
        'La certification a été mise à jour, mais l’ancienne attestation n’a pas pu être nettoyée',
      );
    },
    [data.certifications, mutateAndCleanFile],
  );
  const deleteCertification = useCallback(
    (id: string) => {
      const certification = data.certifications.find((item) => item.id === id);
      return mutateAndCleanFile(
        () =>
          createSupabaseBrowserClient()
            .from('certifications')
            .delete()
            .eq('id', id),
        certification?.fileUrl,
        'La certification a été supprimée, mais son attestation n’a pas pu être nettoyée',
      );
    },
    [data.certifications, mutateAndCleanFile],
  );
  const toggleCertification = useCallback(
    (id: string) => {
      const certification = data.certifications.find((item) => item.id === id);
      if (!certification) return Promise.reject(new Error('Certification introuvable.'));
      return mutate(() =>
        createSupabaseBrowserClient()
          .from('certifications')
          .update({ visible: !certification.visible })
          .eq('id', id),
      );
    },
    [data.certifications, mutate],
  );

  const updateProfile = useCallback(
    (profile: Pick<Profile, 'status' | 'statusDetail'>) =>
      mutate(() =>
        updateProfileRow({
          status: profile.status,
          status_detail: profile.statusDetail,
        }),
      ),
    [mutate],
  );

  const updateHeroPhoto = useCallback(
    (url: string) => mutate(() => updateProfileRow({ hero_photo_url: url })),
    [mutate],
  );

  const updateSettings = useCallback(
    (settings: Pick<AdminSettings, 'maintenance' | 'message'>) =>
      mutate(() =>
        updateProfileRow({
          maintenance: settings.maintenance,
          maintenance_message: settings.message,
        }),
      ),
    [mutate],
  );

  const uploadPortfolioFile = useCallback(
    async (
      file: File,
      folder: 'resources' | 'certifications' | 'projects' | 'profile',
    ) => {
      if (file.size > MAX_FILE_SIZE) {
        throw new Error('Le fichier ne peut pas dépasser 5 Mo.');
      }
      if (!allowedFileTypes.includes(file.type)) {
        throw new Error('Format non accepté. Utilise un PDF, JPG, PNG ou WebP.');
      }

      const safeName = file.name
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .slice(0, 120);
      const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
      const supabase = createSupabaseBrowserClient();
      const { error: uploadError } = await supabase.storage
        .from('portfolio')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data: publicUrl } = supabase.storage.from('portfolio').getPublicUrl(path);
      if (!publicUrl.publicUrl) {
        throw new Error('Supabase n’a pas retourné l’URL publique du fichier.');
      }
      return { url: publicUrl.publicUrl, fileName: file.name, fileSize: file.size };
    },
    [],
  );

  const value = useMemo<AdminDataContextValue>(
    () => ({
      data,
      ready,
      error,
      addResource,
      updateResource,
      deleteResource,
      toggleResource,
      addCertification,
      updateCertification,
      deleteCertification,
      toggleCertification,
      updateProfile,
      updateHeroPhoto,
      updateSettings,
      uploadPortfolioFile,
      refresh,
    }),
    [
      data,
      ready,
      error,
      addResource,
      updateResource,
      deleteResource,
      toggleResource,
      addCertification,
      updateCertification,
      deleteCertification,
      toggleCertification,
      updateProfile,
      updateHeroPhoto,
      updateSettings,
      uploadPortfolioFile,
      refresh,
    ],
  );

  return (
    <AdminDataContext.Provider value={value}>
      {error ? (
        <div className="mx-auto max-w-3xl p-6 sm:py-12">
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-white p-6 shadow-service"
          >
            <h1 className="text-lg font-bold text-midnight_text">
              Connexion à Supabase impossible
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-grey">{error}</p>
            <p className="mt-3 text-xs leading-relaxed text-grey">
              Vérifie les variables d’environnement et les politiques RLS des tables existantes.
            </p>
          </div>
        </div>
      ) : (
        children
      )}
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
  async signOut() {
    const { error: signOutError } =
      await createSupabaseBrowserClient().auth.signOut();
    if (signOutError) throw new Error(signOutError.message);
  },
};
