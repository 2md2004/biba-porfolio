'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  IconButton,
  Modal,
  PageHeader,
  Toggle,
  inputClass,
  useToast,
} from '@/components/Admin/ui';
import { useAdminData } from '@/lib/admin/store';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { Database } from '@/lib/supabase/database.types';
import { removePortfolioFileIfUnreferenced } from '@/lib/admin/storage';

type Project = Database['public']['Tables']['projets']['Row'];
type Competence = Database['public']['Tables']['competences']['Row'];
type JourneyItem = Database['public']['Tables']['parcours']['Row'];
type SocialLink = Database['public']['Tables']['liens_sociaux']['Row'];
type ContentTab = 'projects' | 'competences' | 'journey' | 'socials';

type ContentData = {
  projects: Project[];
  competences: Competence[];
  journey: JourneyItem[];
  socials: SocialLink[];
};

type ProjectForm = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  shortDescription: string;
  missions: string;
  skills: string;
  coverUrl: string;
  coverFit: 'cover' | 'contain';
  featured: boolean;
  published: boolean;
  position: string;
};

type CompetenceForm = {
  slug: string;
  title: string;
  summary: string;
  icon: string;
  tools: string;
  published: boolean;
  position: string;
};

type JourneyForm = {
  period: string;
  title: string;
  organisation: string;
  location: string;
  description: string;
  tags: string;
  imageUrl: string;
  isCurrent: boolean;
  kind: string;
  published: boolean;
  position: string;
};

type SocialForm = {
  label: string;
  href: string;
  icon: string;
  published: boolean;
  position: string;
};

type DeleteTarget = {
  tab: ContentTab;
  id: string;
  title: string;
};

const tabs: { id: ContentTab; label: string; icon: string }[] = [
  { id: 'projects', label: 'Projets', icon: 'solar:case-minimalistic-linear' },
  { id: 'competences', label: 'Compétences', icon: 'solar:layers-minimalistic-linear' },
  { id: 'journey', label: 'Parcours', icon: 'solar:clipboard-list-linear' },
  { id: 'socials', label: 'Réseaux sociaux', icon: 'solar:share-linear' },
];

const emptyData: ContentData = {
  projects: [],
  competences: [],
  journey: [],
  socials: [],
};

const emptyProject: ProjectForm = {
  slug: '',
  title: '',
  subtitle: '',
  category: '',
  shortDescription: '',
  missions: '',
  skills: '',
  coverUrl: '',
  coverFit: 'cover',
  featured: false,
  published: true,
  position: '1',
};

const emptyCompetence: CompetenceForm = {
  slug: '',
  title: '',
  summary: '',
  icon: 'solar:layers-outline',
  tools: '',
  published: true,
  position: '1',
};

const emptyJourney: JourneyForm = {
  period: '',
  title: '',
  organisation: '',
  location: '',
  description: '',
  tags: '',
  imageUrl: '',
  isCurrent: false,
  kind: 'formation',
  published: true,
  position: '1',
};

const emptySocial: SocialForm = {
  label: '',
  href: '',
  icon: 'solar:link-minimalistic-2-linear',
  published: true,
  position: '1',
};

function splitList(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function toSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function positionValue(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function getTabLabel(tab: ContentTab) {
  return tabs.find((item) => item.id === tab)?.label ?? 'Contenu';
}

export default function AdminContentPage() {
  const { uploadPortfolioFile } = useAdminData();
  const toast = useToast();
  const [data, setData] = useState<ContentData>(emptyData);
  const [activeTab, setActiveTab] = useState<ContentTab>('projects');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [selectedCover, setSelectedCover] = useState<File | null>(null);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProject);
  const [competenceForm, setCompetenceForm] =
    useState<CompetenceForm>(emptyCompetence);
  const [journeyForm, setJourneyForm] = useState<JourneyForm>(emptyJourney);
  const [socialForm, setSocialForm] = useState<SocialForm>(emptySocial);

  const refresh = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const [projectsResult, competencesResult, journeyResult, socialsResult] =
      await Promise.all([
        supabase.from('projets').select('*').order('position', { ascending: true }),
        supabase
          .from('competences')
          .select('*')
          .order('position', { ascending: true }),
        supabase.from('parcours').select('*').order('position', { ascending: true }),
        supabase
          .from('liens_sociaux')
          .select('*')
          .order('position', { ascending: true }),
      ]);

    if (projectsResult.error) throw new Error(projectsResult.error.message);
    if (competencesResult.error) throw new Error(competencesResult.error.message);
    if (journeyResult.error) throw new Error(journeyResult.error.message);
    if (socialsResult.error) throw new Error(socialsResult.error.message);

    setData({
      projects: projectsResult.data ?? [],
      competences: competencesResult.data ?? [],
      journey: journeyResult.data ?? [],
      socials: socialsResult.data ?? [],
    });
    setError('');
    setLoadFailed(false);
  }, []);

  useEffect(() => {
    let active = true;
    refresh()
      .catch((cause: unknown) => {
        if (active) {
          setLoadFailed(true);
          setError(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger le contenu du site.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refresh]);

  const currentCount = data[activeTab].length;
  const addLabel =
    activeTab === 'projects'
      ? 'Ajouter un projet'
      : activeTab === 'competences'
        ? 'Ajouter une compétence'
        : activeTab === 'journey'
          ? 'Ajouter une entrée'
          : 'Ajouter un lien social';

  const openCreate = () => {
    setEditingId(null);
    setFormError('');
    setSelectedCover(null);
    setProjectForm({ ...emptyProject, position: String(data.projects.length + 1) });
    setCompetenceForm({
      ...emptyCompetence,
      position: String(data.competences.length + 1),
    });
    setJourneyForm({ ...emptyJourney, position: String(data.journey.length + 1) });
    setSocialForm({ ...emptySocial, position: String(data.socials.length + 1) });
    setFormOpen(true);
  };

  const openProjectEdit = (project: Project) => {
    setEditingId(project.id);
    setSelectedCover(null);
    setProjectForm({
      slug: project.slug,
      title: project.title,
      subtitle: project.subtitle ?? '',
      category: project.category ?? '',
      shortDescription: project.short_description ?? '',
      missions: (project.missions ?? []).join('\n'),
      skills: (project.skills ?? []).join('\n'),
      coverUrl: project.cover_url ?? '',
      coverFit: project.cover_fit === 'contain' ? 'contain' : 'cover',
      featured: project.featured,
      published: project.published,
      position: String(project.position),
    });
    setFormError('');
    setFormOpen(true);
  };

  const openCompetenceEdit = (competence: Competence) => {
    setEditingId(competence.id);
    setCompetenceForm({
      slug: competence.slug,
      title: competence.title,
      summary: competence.summary ?? '',
      icon: competence.icon ?? '',
      tools: (competence.tools ?? []).join('\n'),
      published: competence.published,
      position: String(competence.position),
    });
    setFormError('');
    setFormOpen(true);
  };

  const openJourneyEdit = (item: JourneyItem) => {
    setEditingId(item.id);
    setJourneyForm({
      period: item.period,
      title: item.title,
      organisation: item.organisation ?? '',
      location: item.location ?? '',
      description: item.description ?? '',
      tags: (item.tags ?? []).join('\n'),
      imageUrl: item.image_url ?? '',
      isCurrent: item.is_current,
      kind: item.kind,
      published: item.published,
      position: String(item.position),
    });
    setFormError('');
    setFormOpen(true);
  };

  const openSocialEdit = (item: SocialLink) => {
    setEditingId(item.id);
    setSocialForm({
      label: item.label,
      href: item.href,
      icon: item.icon ?? '',
      published: item.published,
      position: String(item.position),
    });
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setSelectedCover(null);
    setFormError('');
  };

  const refreshAfterWrite = async (successMessage: string) => {
    try {
      await refresh();
      toast(successMessage);
    } catch (cause) {
      const details =
        cause instanceof Error ? cause.message : 'erreur inconnue lors du rechargement';
      setError(`Modification enregistrée, mais l’actualisation a échoué : ${details}`);
    }
  };

  const retryLoad = async () => {
    setLoading(true);
    setError('');
    try {
      await refresh();
    } catch (cause) {
      setLoadFailed(true);
      setError(
        cause instanceof Error ? cause.message : 'Impossible de charger le contenu du site.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const supabase = createSupabaseBrowserClient();
    let uploadedCoverUrl: string | null = null;
    let previousCoverUrl: string | null = null;
    let savedCoverUrl: string | null = null;
    let previousJourneyImageUrl: string | null = null;
    let savedJourneyImageUrl: string | null = null;

    try {
      if (activeTab === 'projects') {
        const title = projectForm.title.trim();
        const slug = toSlug(projectForm.slug || title);
        if (!title || !slug) throw new Error('Le titre et le slug du projet sont obligatoires.');

        previousCoverUrl = editingId
          ? data.projects.find((project) => project.id === editingId)?.cover_url ?? null
          : null;
        const uploaded = selectedCover
          ? await uploadPortfolioFile(selectedCover, 'projects')
          : null;
        uploadedCoverUrl = uploaded?.url ?? null;
        const coverUrl = uploaded?.url ?? projectForm.coverUrl.trim();
        if (!coverUrl) throw new Error('Ajoute une image de couverture ou une URL.');

        const payload = {
          slug,
          title,
          subtitle: projectForm.subtitle.trim(),
          category: projectForm.category.trim(),
          short_description: projectForm.shortDescription.trim(),
          missions: splitList(projectForm.missions),
          skills: splitList(projectForm.skills),
          cover_url: coverUrl,
          cover_fit: projectForm.coverFit,
          featured: projectForm.featured,
          published: projectForm.published,
          position: positionValue(projectForm.position),
        };
        const result = editingId
          ? await supabase
              .from('projets')
              .update(payload)
              .eq('id', editingId)
              .select('id')
              .single()
          : await supabase.from('projets').insert(payload).select('id').single();
        if (result.error) throw new Error(result.error.message);
        savedCoverUrl = coverUrl;
        uploadedCoverUrl = null;
      } else if (activeTab === 'competences') {
        const title = competenceForm.title.trim();
        const slug = toSlug(competenceForm.slug || title);
        if (!title || !slug) throw new Error('Le titre et le slug sont obligatoires.');

        const payload = {
          slug,
          title,
          summary: competenceForm.summary.trim(),
          icon: competenceForm.icon.trim(),
          tools: splitList(competenceForm.tools),
          published: competenceForm.published,
          position: positionValue(competenceForm.position),
        };
        const result = editingId
          ? await supabase
              .from('competences')
              .update(payload)
              .eq('id', editingId)
              .select('id')
              .single()
          : await supabase.from('competences').insert(payload).select('id').single();
        if (result.error) throw new Error(result.error.message);
      } else if (activeTab === 'journey') {
        if (!journeyForm.title.trim() || !journeyForm.period.trim()) {
          throw new Error('Le titre et la période du parcours sont obligatoires.');
        }

        previousJourneyImageUrl = editingId
          ? data.journey.find((item) => item.id === editingId)?.image_url ?? null
          : null;
        const payload = {
          period: journeyForm.period.trim(),
          title: journeyForm.title.trim(),
          organisation: journeyForm.organisation.trim(),
          location: journeyForm.location.trim(),
          description: journeyForm.description.trim(),
          tags: splitList(journeyForm.tags),
          image_url: journeyForm.imageUrl.trim(),
          is_current: journeyForm.isCurrent,
          kind: journeyForm.kind.trim() || 'formation',
          published: journeyForm.published,
          position: positionValue(journeyForm.position),
        };
        const result = editingId
          ? await supabase
              .from('parcours')
              .update(payload)
              .eq('id', editingId)
              .select('id')
              .single()
          : await supabase.from('parcours').insert(payload).select('id').single();
        if (result.error) throw new Error(result.error.message);
        savedJourneyImageUrl = payload.image_url;
      } else {
        const label = socialForm.label.trim();
        const href = socialForm.href.trim();
        if (!label || !href) throw new Error('Le nom et le lien sont obligatoires.');
        if (!/^(https?:\/\/|mailto:|tel:)/i.test(href)) {
          throw new Error('Utilise un lien HTTPS, mailto: ou tel:.');
        }

        const payload = {
          label,
          href,
          icon: socialForm.icon.trim(),
          published: socialForm.published,
          position: positionValue(socialForm.position),
        };
        const result = editingId
          ? await supabase
              .from('liens_sociaux')
              .update(payload)
              .eq('id', editingId)
              .select('id')
              .single()
          : await supabase.from('liens_sociaux').insert(payload).select('id').single();
        if (result.error) throw new Error(result.error.message);
      }

      closeForm();
      await refreshAfterWrite(editingId ? 'Contenu mis à jour.' : 'Contenu ajouté.');
      if (previousCoverUrl && previousCoverUrl !== savedCoverUrl) {
        try {
          await removePortfolioFileIfUnreferenced(previousCoverUrl);
        } catch (cause) {
          const details =
            cause instanceof Error ? cause.message : 'erreur inconnue';
          setError(
            `Le projet a été enregistré, mais l’ancienne image n’a pas pu être nettoyée : ${details}`,
          );
        }
      }
      if (
        previousJourneyImageUrl &&
        previousJourneyImageUrl !== savedJourneyImageUrl
      ) {
        try {
          await removePortfolioFileIfUnreferenced(previousJourneyImageUrl);
        } catch (cause) {
          const details =
            cause instanceof Error ? cause.message : 'erreur inconnue';
          setError(
            `Le parcours a été enregistré, mais l’ancienne image n’a pas pu être nettoyée : ${details}`,
          );
        }
      }
    } catch (cause) {
      let details =
        cause instanceof Error ? cause.message : 'Le contenu n’a pas pu être enregistré.';
      if (uploadedCoverUrl) {
        try {
          await removePortfolioFileIfUnreferenced(uploadedCoverUrl);
        } catch (cleanupCause) {
          const cleanupDetails =
            cleanupCause instanceof Error
              ? cleanupCause.message
              : 'erreur inconnue';
          details += ` L’image téléversée n’a pas pu être nettoyée : ${cleanupDetails}`;
        }
      }
      setFormError(details);
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (tab: ContentTab, id: string, published: boolean) => {
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const result =
        tab === 'projects'
          ? await supabase
              .from('projets')
              .update({ published: !published })
              .eq('id', id)
              .select('id')
              .single()
          : tab === 'competences'
            ? await supabase
                .from('competences')
                .update({ published: !published })
                .eq('id', id)
                .select('id')
                .single()
            : tab === 'journey'
              ? await supabase
                  .from('parcours')
                  .update({ published: !published })
                  .eq('id', id)
                  .select('id')
                  .single()
              : await supabase
                  .from('liens_sociaux')
                  .update({ published: !published })
                  .eq('id', id)
                  .select('id')
                  .single();
      if (result.error) throw new Error(result.error.message);
      if (!result.data) {
        throw new Error('Aucun élément n’a été modifié. Vérifie les droits d’accès Supabase.');
      }
      await refreshAfterWrite(
        published ? 'Élément masqué du site.' : 'Élément publié sur le site.',
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'La visibilité n’a pas pu être modifiée.',
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    const deletedFileUrl =
      deleteTarget.tab === 'projects'
        ? data.projects.find((project) => project.id === deleteTarget.id)?.cover_url
        : deleteTarget.tab === 'journey'
          ? data.journey.find((item) => item.id === deleteTarget.id)?.image_url
          : null;
    try {
      const supabase = createSupabaseBrowserClient();
      const result =
        deleteTarget.tab === 'projects'
          ? await supabase
              .from('projets')
              .delete()
              .eq('id', deleteTarget.id)
              .select('id')
              .single()
          : deleteTarget.tab === 'competences'
            ? await supabase
                .from('competences')
                .delete()
                .eq('id', deleteTarget.id)
                .select('id')
                .single()
            : deleteTarget.tab === 'journey'
              ? await supabase
                  .from('parcours')
                  .delete()
                  .eq('id', deleteTarget.id)
                  .select('id')
                  .single()
              : await supabase
                  .from('liens_sociaux')
                  .delete()
                  .eq('id', deleteTarget.id)
                  .select('id')
                  .single();
      if (result.error) throw new Error(result.error.message);
      if (!result.data) {
        throw new Error('Aucun élément n’a été supprimé. Vérifie les droits d’accès Supabase.');
      }
      setDeleteTarget(null);
      await refreshAfterWrite('Élément supprimé.');
      if (deletedFileUrl) {
        try {
          await removePortfolioFileIfUnreferenced(deletedFileUrl);
        } catch (cause) {
          const details =
            cause instanceof Error ? cause.message : 'erreur inconnue';
          setError(
            `L’élément a été supprimé, mais son fichier n’a pas pu être nettoyé : ${details}`,
          );
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'La suppression a échoué.');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Gestion du portfolio"
        title="Contenu du site"
        description="Ajoute, modifie, publie ou retire les contenus des tables Supabase existantes."
        actions={
          <Button icon="solar:add-circle-linear" onClick={openCreate}>
            {addLabel}
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-white p-2 shadow-service">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-primary text-white shadow-sm shadow-primary/20'
                : 'text-grey hover:bg-section hover:text-midnight_text'
            }`}
          >
            <Icon icon={tab.icon} width={17} height={17} />
            {tab.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[0.62rem] ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-section text-grey'
              }`}
            >
              {data[tab.id].length}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-grey">
          <Icon
            icon="solar:refresh-circle-linear"
            className="animate-spin text-primary"
            width={18}
            height={18}
          />
          Chargement du contenu…
        </div>
      ) : loadFailed && currentCount === 0 ? (
        <EmptyState
          icon="solar:danger-triangle-linear"
          title="Le contenu ne peut pas être chargé"
          description="Vérifie les droits de lecture de ton compte administrateur et réessaie."
          action={
            <Button icon="solar:refresh-circle-linear" onClick={() => void retryLoad()}>
              Réessayer
            </Button>
          }
        />
      ) : currentCount === 0 ? (
        <EmptyState
          icon={tabs.find((item) => item.id === activeTab)?.icon ?? 'solar:documents-linear'}
          title={`Aucun contenu dans ${getTabLabel(activeTab).toLowerCase()}`}
          description="Ajoute un premier élément : il sera enregistré dans la table Supabase correspondante."
          action={
            <Button icon="solar:add-circle-linear" onClick={openCreate}>
              Ajouter
            </Button>
          }
        />
      ) : activeTab === 'projects' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.projects.map((project) => (
            <article
              key={project.id}
              className="overflow-hidden rounded-2xl border border-border/80 bg-white shadow-service"
            >
              <div className="relative aspect-[16/9] bg-section">
                {project.cover_url && (
                  <Image
                    src={project.cover_url}
                    alt={`Couverture de ${project.title}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className={project.cover_fit === 'contain' ? 'object-contain p-3' : 'object-cover'}
                  />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-midnight_text">
                      {project.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-grey">
                      {project.short_description}
                    </p>
                  </div>
                  <Badge tone={project.published ? 'green' : 'slate'}>
                    {project.published ? 'Publié' : 'Masqué'}
                  </Badge>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                  <Toggle
                    checked={project.published}
                    hideLabel
                    label={`Publier ${project.title}`}
                    onChange={() =>
                      void togglePublished('projects', project.id, project.published)
                    }
                  />
                  <div className="flex items-center gap-1">
                    <IconButton
                      icon="solar:pen-linear"
                      label={`Modifier ${project.title}`}
                      tone="primary"
                      onClick={() => openProjectEdit(project)}
                    />
                    <IconButton
                      icon="solar:trash-bin-trash-linear"
                      label={`Supprimer ${project.title}`}
                      tone="danger"
                      onClick={() =>
                        setDeleteTarget({
                          tab: 'projects',
                          id: project.id,
                          title: project.title,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : activeTab === 'competences' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.competences.map((competence) => (
            <article
              key={competence.id}
              className="rounded-2xl border border-border/80 bg-white p-4 shadow-service"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon icon={competence.icon ?? 'solar:layers-outline'} width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-midnight_text">{competence.title}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-grey">
                    {competence.summary}
                  </p>
                </div>
                <Badge tone={competence.published ? 'green' : 'slate'}>
                  {competence.published ? 'Publié' : 'Masqué'}
                </Badge>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <Toggle
                  checked={competence.published}
                  hideLabel
                  label={`Publier ${competence.title}`}
                  onChange={() =>
                    void togglePublished('competences', competence.id, competence.published)
                  }
                />
                <div className="flex items-center gap-1">
                  <IconButton
                    icon="solar:pen-linear"
                    label={`Modifier ${competence.title}`}
                    tone="primary"
                    onClick={() => openCompetenceEdit(competence)}
                  />
                  <IconButton
                    icon="solar:trash-bin-trash-linear"
                    label={`Supprimer ${competence.title}`}
                    tone="danger"
                    onClick={() =>
                      setDeleteTarget({
                        tab: 'competences',
                        id: competence.id,
                        title: competence.title,
                      })
                    }
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : activeTab === 'journey' ? (
        <div className="space-y-3">
          {data.journey.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap items-start gap-4 rounded-2xl border border-border/80 bg-white p-4 shadow-service"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon
                  icon={item.kind === 'experience' ? 'solar:case-linear' : 'solar:graduation-cap-linear'}
                  width={20}
                  height={20}
                />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-midnight_text">{item.title}</h2>
                  {item.is_current && <Badge tone="blue">En cours</Badge>}
                  <Badge tone={item.published ? 'green' : 'slate'}>
                    {item.published ? 'Publié' : 'Masqué'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-grey">
                  {item.period} · {item.organisation}
                </p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-grey">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Toggle
                  checked={item.published}
                  hideLabel
                  label={`Publier ${item.title}`}
                  onChange={() => void togglePublished('journey', item.id, item.published)}
                />
                <IconButton
                  icon="solar:pen-linear"
                  label={`Modifier ${item.title}`}
                  tone="primary"
                  onClick={() => openJourneyEdit(item)}
                />
                <IconButton
                  icon="solar:trash-bin-trash-linear"
                  label={`Supprimer ${item.title}`}
                  tone="danger"
                  onClick={() =>
                    setDeleteTarget({ tab: 'journey', id: item.id, title: item.title })
                  }
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.socials.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-border/80 bg-white p-4 shadow-service"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon icon={item.icon ?? 'solar:link-minimalistic-2-linear'} width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-midnight_text">{item.label}</h2>
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="mt-1 block truncate text-xs text-primary hover:underline"
                  >
                    {item.href}
                  </a>
                </div>
                <Badge tone={item.published ? 'green' : 'slate'}>
                  {item.published ? 'Publié' : 'Masqué'}
                </Badge>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
                <Toggle
                  checked={item.published}
                  hideLabel
                  label={`Publier ${item.label}`}
                  onChange={() => void togglePublished('socials', item.id, item.published)}
                />
                <div className="flex items-center gap-1">
                  <IconButton
                    icon="solar:pen-linear"
                    label={`Modifier ${item.label}`}
                    tone="primary"
                    onClick={() => openSocialEdit(item)}
                  />
                  <IconButton
                    icon="solar:trash-bin-trash-linear"
                    label={`Supprimer ${item.label}`}
                    tone="danger"
                    onClick={() =>
                      setDeleteTarget({ tab: 'socials', id: item.id, title: item.label })
                    }
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={`${editingId ? 'Modifier' : 'Ajouter'} — ${getTabLabel(activeTab)}`}
        description="Les modifications sont enregistrées dans la table Supabase existante."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={closeForm} disabled={saving}>
              Annuler
            </Button>
            <Button
              icon={editingId ? 'solar:check-circle-linear' : 'solar:add-circle-linear'}
              type="submit"
              form="portfolio-content-form"
              disabled={saving}
            >
              {saving ? 'Enregistrement…' : editingId ? 'Enregistrer' : 'Ajouter'}
            </Button>
          </>
        }
      >
        <form
          id="portfolio-content-form"
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >
          {activeTab === 'projects' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Titre du projet" htmlFor="project-title" required>
                  <input
                    id="project-title"
                    className={inputClass}
                    value={projectForm.title}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, title: event.target.value }))
                    }
                    required
                  />
                </Field>
                <Field label="Slug" htmlFor="project-slug" hint="Généré depuis le titre s’il est vide.">
                  <input
                    id="project-slug"
                    className={inputClass}
                    value={projectForm.slug}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, slug: event.target.value }))
                    }
                    placeholder="mon-projet"
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sous-titre" htmlFor="project-subtitle">
                  <input
                    id="project-subtitle"
                    className={inputClass}
                    value={projectForm.subtitle}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, subtitle: event.target.value }))
                    }
                  />
                </Field>
                <Field label="Catégorie" htmlFor="project-category">
                  <input
                    id="project-category"
                    className={inputClass}
                    value={projectForm.category}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, category: event.target.value }))
                    }
                    placeholder="UX/UI Design"
                  />
                </Field>
              </div>
              <Field label="Description courte" htmlFor="project-description">
                <textarea
                  id="project-description"
                  rows={3}
                  className={`${inputClass} resize-y`}
                  value={projectForm.shortDescription}
                  onChange={(event) =>
                    setProjectForm((current) => ({
                      ...current,
                      shortDescription: event.target.value,
                    }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Missions" htmlFor="project-missions" hint="Une mission par ligne.">
                  <textarea
                    id="project-missions"
                    rows={5}
                    className={`${inputClass} resize-y`}
                    value={projectForm.missions}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, missions: event.target.value }))
                    }
                  />
                </Field>
                <Field label="Compétences mobilisées" htmlFor="project-skills" hint="Une compétence par ligne.">
                  <textarea
                    id="project-skills"
                    rows={5}
                    className={`${inputClass} resize-y`}
                    value={projectForm.skills}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, skills: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Image de couverture" htmlFor="project-cover-file" hint="JPG, PNG ou WebP — 5 Mo maximum.">
                  <input
                    id="project-cover-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className={inputClass}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      setSelectedCover(file);
                      event.target.value = '';
                    }}
                  />
                </Field>
                <Field label="Ou URL de couverture" htmlFor="project-cover-url">
                  <input
                    id="project-cover-url"
                    className={inputClass}
                    value={projectForm.coverUrl}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, coverUrl: event.target.value }))
                    }
                    placeholder="/images/projects/mon-projet.webp"
                  />
                </Field>
              </div>
              {selectedCover && (
                <p className="text-xs text-grey">Image sélectionnée : {selectedCover.name}</p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ajustement de l’image" htmlFor="project-cover-fit">
                  <select
                    id="project-cover-fit"
                    className={inputClass}
                    value={projectForm.coverFit}
                    onChange={(event) =>
                      setProjectForm((current) => ({
                        ...current,
                        coverFit: event.target.value === 'contain' ? 'contain' : 'cover',
                      }))
                    }
                  >
                    <option value="cover">Remplir le cadre</option>
                    <option value="contain">Afficher l’image entière</option>
                  </select>
                </Field>
                <Field label="Ordre d’affichage" htmlFor="project-position">
                  <input
                    id="project-position"
                    type="number"
                    min="1"
                    className={inputClass}
                    value={projectForm.position}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, position: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <div className="flex flex-wrap gap-5">
                <label className="inline-flex items-center gap-2 text-sm text-midnight_text">
                  <input
                    type="checkbox"
                    checked={projectForm.featured}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, featured: event.target.checked }))
                    }
                  />
                  Projet mis en avant
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-midnight_text">
                  <input
                    type="checkbox"
                    checked={projectForm.published}
                    onChange={(event) =>
                      setProjectForm((current) => ({ ...current, published: event.target.checked }))
                    }
                  />
                  Publier sur le site
                </label>
              </div>
            </>
          )}

          {activeTab === 'competences' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nom de la compétence" htmlFor="competence-title" required>
                  <input
                    id="competence-title"
                    className={inputClass}
                    value={competenceForm.title}
                    onChange={(event) =>
                      setCompetenceForm((current) => ({ ...current, title: event.target.value }))
                    }
                    required
                  />
                </Field>
                <Field label="Slug" htmlFor="competence-slug" hint="Généré depuis le titre s’il est vide.">
                  <input
                    id="competence-slug"
                    className={inputClass}
                    value={competenceForm.slug}
                    onChange={(event) =>
                      setCompetenceForm((current) => ({ ...current, slug: event.target.value }))
                    }
                    placeholder="design-graphique"
                  />
                </Field>
              </div>
              <Field label="Description" htmlFor="competence-summary">
                <textarea
                  id="competence-summary"
                  rows={3}
                  className={`${inputClass} resize-y`}
                  value={competenceForm.summary}
                  onChange={(event) =>
                    setCompetenceForm((current) => ({ ...current, summary: event.target.value }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Icône Iconify" htmlFor="competence-icon" hint="Ex. solar:layers-outline">
                  <input
                    id="competence-icon"
                    className={inputClass}
                    value={competenceForm.icon}
                    onChange={(event) =>
                      setCompetenceForm((current) => ({ ...current, icon: event.target.value }))
                    }
                  />
                </Field>
                <Field label="Ordre d’affichage" htmlFor="competence-position">
                  <input
                    id="competence-position"
                    type="number"
                    min="1"
                    className={inputClass}
                    value={competenceForm.position}
                    onChange={(event) =>
                      setCompetenceForm((current) => ({ ...current, position: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <Field label="Outils et savoir-faire" htmlFor="competence-tools" hint="Un élément par ligne.">
                <textarea
                  id="competence-tools"
                  rows={5}
                  className={`${inputClass} resize-y`}
                  value={competenceForm.tools}
                  onChange={(event) =>
                    setCompetenceForm((current) => ({ ...current, tools: event.target.value }))
                  }
                />
              </Field>
              <label className="inline-flex items-center gap-2 text-sm text-midnight_text">
                <input
                  type="checkbox"
                  checked={competenceForm.published}
                  onChange={(event) =>
                    setCompetenceForm((current) => ({ ...current, published: event.target.checked }))
                  }
                />
                Publier sur le site
              </label>
            </>
          )}

          {activeTab === 'journey' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Intitulé" htmlFor="journey-title" required>
                  <input
                    id="journey-title"
                    className={inputClass}
                    value={journeyForm.title}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, title: event.target.value }))
                    }
                    required
                  />
                </Field>
                <Field label="Période" htmlFor="journey-period" required>
                  <input
                    id="journey-period"
                    className={inputClass}
                    value={journeyForm.period}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, period: event.target.value }))
                    }
                    placeholder="Depuis janvier 2026"
                    required
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Établissement ou organisation" htmlFor="journey-organisation">
                  <input
                    id="journey-organisation"
                    className={inputClass}
                    value={journeyForm.organisation}
                    onChange={(event) =>
                      setJourneyForm((current) => ({
                        ...current,
                        organisation: event.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Lieu" htmlFor="journey-location">
                  <input
                    id="journey-location"
                    className={inputClass}
                    value={journeyForm.location}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, location: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <Field label="Description" htmlFor="journey-description">
                <textarea
                  id="journey-description"
                  rows={4}
                  className={`${inputClass} resize-y`}
                  value={journeyForm.description}
                  onChange={(event) =>
                    setJourneyForm((current) => ({ ...current, description: event.target.value }))
                  }
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Type" htmlFor="journey-kind" hint="Valeur existante dans votre table parcours.">
                  <input
                    id="journey-kind"
                    className={inputClass}
                    value={journeyForm.kind}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, kind: event.target.value }))
                    }
                  />
                </Field>
                <Field label="Image (URL)" htmlFor="journey-image">
                  <input
                    id="journey-image"
                    className={inputClass}
                    value={journeyForm.imageUrl}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, imageUrl: event.target.value }))
                    }
                    placeholder="/images/journey/formation.jpg"
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Tags" htmlFor="journey-tags" hint="Un tag par ligne.">
                  <textarea
                    id="journey-tags"
                    rows={4}
                    className={`${inputClass} resize-y`}
                    value={journeyForm.tags}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, tags: event.target.value }))
                    }
                  />
                </Field>
                <Field label="Ordre d’affichage" htmlFor="journey-position">
                  <input
                    id="journey-position"
                    type="number"
                    min="1"
                    className={inputClass}
                    value={journeyForm.position}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, position: event.target.value }))
                    }
                  />
                </Field>
              </div>
              <div className="flex flex-wrap gap-5">
                <label className="inline-flex items-center gap-2 text-sm text-midnight_text">
                  <input
                    type="checkbox"
                    checked={journeyForm.isCurrent}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, isCurrent: event.target.checked }))
                    }
                  />
                  Parcours en cours
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-midnight_text">
                  <input
                    type="checkbox"
                    checked={journeyForm.published}
                    onChange={(event) =>
                      setJourneyForm((current) => ({ ...current, published: event.target.checked }))
                    }
                  />
                  Publier sur le site
                </label>
              </div>
            </>
          )}

          {activeTab === 'socials' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nom du réseau" htmlFor="social-label" required>
                  <input
                    id="social-label"
                    className={inputClass}
                    value={socialForm.label}
                    onChange={(event) =>
                      setSocialForm((current) => ({ ...current, label: event.target.value }))
                    }
                    required
                  />
                </Field>
                <Field label="Icône Iconify" htmlFor="social-icon">
                  <input
                    id="social-icon"
                    className={inputClass}
                    value={socialForm.icon}
                    onChange={(event) =>
                      setSocialForm((current) => ({ ...current, icon: event.target.value }))
                    }
                    placeholder="mdi:linkedin"
                  />
                </Field>
              </div>
              <Field label="Lien" htmlFor="social-href" hint="Lien HTTPS, mailto: ou tel:." required>
                <input
                  id="social-href"
                  className={inputClass}
                  value={socialForm.href}
                  onChange={(event) =>
                    setSocialForm((current) => ({ ...current, href: event.target.value }))
                  }
                  placeholder="https://…"
                  required
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ordre d’affichage" htmlFor="social-position">
                  <input
                    id="social-position"
                    type="number"
                    min="1"
                    className={inputClass}
                    value={socialForm.position}
                    onChange={(event) =>
                      setSocialForm((current) => ({ ...current, position: event.target.value }))
                    }
                  />
                </Field>
                <label className="inline-flex items-center gap-2 self-end pb-2 text-sm text-midnight_text">
                  <input
                    type="checkbox"
                    checked={socialForm.published}
                    onChange={(event) =>
                      setSocialForm((current) => ({ ...current, published: event.target.checked }))
                    }
                  />
                  Publier sur le site
                </label>
              </div>
            </>
          )}

          {formError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {formError}
            </p>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer cet élément ?"
        description="Cette suppression est définitive."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Annuler
            </Button>
            <Button variant="danger" icon="solar:trash-bin-trash-linear" onClick={() => void confirmDelete()}>
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-grey">
          Confirmez la suppression de{' '}
          <strong className="text-midnight_text">{deleteTarget?.title}</strong>.
        </p>
      </Modal>
    </div>
  );
}
