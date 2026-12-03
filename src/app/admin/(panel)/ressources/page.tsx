'use client';

import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useAdminData } from '@/lib/admin/store';
import type { Resource, ResourceInput, ResourceKind } from '@/lib/admin/types';
import { removePortfolioFileIfUnreferenced } from '@/lib/admin/storage';
import {
  cn,
  formatDate,
  formatFileSize,
  getHostname,
} from '@/lib/admin/utils';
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

type FormState = Omit<ResourceInput, 'kind'> & { kind: ResourceKind };

const emptyForm: FormState = {
  title: '',
  description: '',
  kind: 'file',
  module: '',
  theme: '',
  skill: '',
  url: '',
  fileName: '',
  fileSize: 0,
  published: true,
};

const kindLabels: Record<ResourceKind, string> = {
  file: 'Fichier',
  link: 'Lien externe',
};

export default function AdminResourcesPage() {
  const {
    data,
    addResource,
    updateResource,
    deleteResource,
    toggleResource,
    uploadPortfolioFile,
  } = useAdminData();
  const toast = useToast();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [toDelete, setToDelete] = useState<Resource | null>(null);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | ResourceKind>('all');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  const modules = useMemo(
    () =>
      Array.from(
        new Set(data.resources.map((resource) => resource.module).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [data.resources],
  );

  const themes = useMemo(
    () =>
      Array.from(
        new Set(data.resources.map((resource) => resource.theme).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [data.resources],
  );

  const skills = useMemo(
    () =>
      Array.from(
        new Set(data.resources.map((resource) => resource.skill).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [data.resources],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return data.resources.filter((resource) => {
      const matchesKind = kindFilter === 'all' || resource.kind === kindFilter;
      const matchesModule =
        moduleFilter === 'all' || resource.module === moduleFilter;
      const matchesSearch =
        !term ||
        [resource.title, resource.description, resource.module, resource.theme, resource.skill]
          .join(' ')
          .toLowerCase()
          .includes(term);
      return matchesKind && matchesModule && matchesSearch;
    });
  }, [data.resources, kindFilter, moduleFilter, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (resource: Resource) => {
    setEditing(resource);
    setForm({
      title: resource.title,
      description: resource.description,
      kind: resource.kind,
      module: resource.module,
      theme: resource.theme,
      skill: resource.skill,
      url: resource.url,
      fileName: resource.fileName,
      fileSize: resource.fileSize,
      published: resource.published,
    });
    setSelectedFile(null);
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setSelectedFile(null);
    setFormError('');
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setFormError('Le titre de la ressource est obligatoire.');
      return;
    }
    if (form.kind === 'file' && !selectedFile && !form.url) {
      setFormError('Ajoute un fichier ou choisis le type « Lien externe ».');
      return;
    }
    if (form.kind === 'link' && !form.url.trim()) {
      setFormError('L’URL du lien externe est obligatoire.');
      return;
    }

    setSaving(true);
    let uploadedUrl: string | null = null;
    try {
      const uploaded = selectedFile
        ? await uploadPortfolioFile(selectedFile, 'resources')
        : null;
      uploadedUrl = uploaded?.url ?? null;
      const payload: ResourceInput = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        url: form.kind === 'file' ? uploaded?.url ?? form.url : form.url.trim(),
        fileName: form.kind === 'file' ? uploaded?.fileName ?? form.fileName : '',
        fileSize: form.kind === 'file' ? uploaded?.fileSize ?? form.fileSize : 0,
      };

      if (editing) {
        await updateResource(editing.id, payload);
        toast('Ressource mise à jour.');
      } else {
        await addResource(payload);
        toast('Ressource ajoutée à ton espace.');
      }
      uploadedUrl = null;
      closeForm();
    } catch (cause) {
      let details =
        cause instanceof Error
          ? cause.message
          : 'La ressource n’a pas pu être enregistrée.';
      if (uploadedUrl) {
        try {
          await removePortfolioFileIfUnreferenced(uploadedUrl);
        } catch (cleanupCause) {
          const cleanupDetails =
            cleanupCause instanceof Error
              ? cleanupCause.message
              : 'erreur inconnue';
          details += ` Le fichier téléversé n’a pas pu être nettoyé : ${cleanupDetails}`;
        }
      }
      setFormError(details);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setPageError('');
    try {
      await deleteResource(toDelete.id);
      toast('Ressource supprimée.', 'info');
      setToDelete(null);
    } catch (cause) {
      setPageError(cause instanceof Error ? cause.message : 'La ressource n’a pas pu être supprimée.');
    }
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setSelectedFile(file);
    setForm((current) => ({
      ...current,
      url: '',
      fileName: file.name,
      fileSize: file.size,
    }));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Contenus pédagogiques"
        title="Ressources"
        description="Upload tes supports de cours, ajoute des liens externes et organise le tout par module, thématique et compétence."
        actions={
          <Button icon="solar:add-circle-linear" onClick={openCreate}>
            Ajouter une ressource
          </Button>
        }
      />

      {pageError && (
        <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {pageError}
        </p>
      )}

      <div className="mb-5 rounded-2xl border border-border/80 bg-white p-4 shadow-service">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Icon
              icon="solar:magnifer-linear"
              width={18}
              height={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-grey/70"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher un titre, un module, une compétence…"
              className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-3.5 text-sm text-midnight_text outline-none transition placeholder:text-grey/55 focus:border-primary focus:ring-4 focus:ring-primary/10"
              aria-label="Rechercher une ressource"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-border bg-section/60 p-1">
              {(
                [
                  { value: 'all', label: 'Tout' },
                  { value: 'file', label: 'Fichiers' },
                  { value: 'link', label: 'Liens' },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setKindFilter(option.value)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    kindFilter === option.value
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-grey hover:text-midnight_text',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <select
              value={moduleFilter}
              onChange={(event) => setModuleFilter(event.target.value)}
              aria-label="Filtrer par module"
              className="h-[2.6rem] rounded-xl border border-border bg-white px-3 text-xs font-medium text-midnight_text outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            >
              <option value="all">Tous les modules</option>
              {modules.map((module) => (
                <option key={module} value={module}>
                  {module}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.7rem] text-grey">
          <span className="font-semibold text-midnight_text">
            {filtered.length} ressource{filtered.length > 1 ? 's' : ''}
          </span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{data.resources.filter((resource) => resource.published).length} publiée(s)</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{data.resources.filter((resource) => resource.kind === 'file').length} fichier(s)</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{data.resources.filter((resource) => resource.kind === 'link').length} lien(s)</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="solar:folder-with-files-linear"
          title={
            data.resources.length === 0
              ? 'Aucune ressource pour l’instant'
              : 'Aucun résultat'
          }
          description={
            data.resources.length === 0
              ? 'Ajoute ton premier support de cours ou un lien externe pour commencer à organiser tes ressources.'
              : 'Essaie un autre mot-clé ou retire les filtres pour retrouver tes ressources.'
          }
          action={
            data.resources.length === 0 ? (
              <Button icon="solar:add-circle-linear" onClick={openCreate}>
                Ajouter ma première ressource
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setKindFilter('all');
                  setModuleFilter('all');
                }}
              >
                Réinitialiser les filtres
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((resource) => (
            <article
              key={resource.id}
              className="rounded-2xl border border-border/80 bg-white p-4 shadow-service transition hover:border-primary/25 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <span
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    resource.kind === 'file'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-violet-50 text-violet-600',
                  )}
                >
                  <Icon
                    icon={
                      resource.kind === 'file'
                        ? 'solar:document-text-linear'
                        : 'solar:link-circle-linear'
                    }
                    width={21}
                    height={21}
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold text-midnight_text sm:text-[0.95rem]">
                          {resource.title}
                        </h2>
                        <Badge tone={resource.kind === 'file' ? 'blue' : 'violet'}>
                          {kindLabels[resource.kind]}
                        </Badge>
                      </div>
                      {resource.description && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-grey">
                          {resource.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {resource.kind === 'file' && resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ouvrir ${resource.fileName}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-grey transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                        >
                          <Icon icon="solar:download-minimalistic-linear" width={17} height={17} />
                        </a>
                      )}
                      <Toggle
                        checked={resource.published}
                        onChange={() => {
                          setPageError('');
                          void toggleResource(resource.id).then(
                            () =>
                              toast(
                                resource.published
                                  ? 'Ressource masquée du portfolio.'
                                  : 'Ressource publiée sur le portfolio.',
                                'info',
                              ),
                            (cause: unknown) =>
                              setPageError(
                                cause instanceof Error
                                  ? cause.message
                                  : 'Le statut n’a pas pu être modifié.',
                              ),
                          );
                        }}
                        label={`Visibilité de ${resource.title}`}
                        hideLabel
                      />
                      <IconButton
                        icon="solar:pen-linear"
                        label={`Modifier ${resource.title}`}
                        tone="primary"
                        onClick={() => openEdit(resource)}
                      />
                      <IconButton
                        icon="solar:trash-bin-trash-linear"
                        label={`Supprimer ${resource.title}`}
                        tone="danger"
                        onClick={() => setToDelete(resource)}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {resource.module && <Badge tone="blue">{resource.module}</Badge>}
                    {resource.theme && <Badge tone="slate">{resource.theme}</Badge>}
                    {resource.skill && <Badge tone="violet">{resource.skill}</Badge>}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-grey">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon
                        icon={
                          resource.kind === 'file'
                            ? 'solar:paperclip-linear'
                            : 'solar:global-linear'
                        }
                        width={13}
                        height={13}
                      />
                      {resource.kind === 'file'
                        ? resource.fileName || 'Aucun fichier'
                        : getHostname(resource.url) || 'Lien externe'}
                    </span>
                    {resource.kind === 'file' && resource.fileSize > 0 && (
                      <>
                        <span className="h-1 w-1 rounded-full bg-border" />
                        <span>{formatFileSize(resource.fileSize)}</span>
                      </>
                    )}
                    <span className="h-1 w-1 rounded-full bg-border" />
                    <span>Ajouté le {formatDate(resource.createdAt)}</span>
                    <span className="h-1 w-1 rounded-full bg-border" />
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 font-semibold',
                        resource.published ? 'text-emerald-600' : 'text-grey',
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          resource.published ? 'bg-emerald-500' : 'bg-slate-400',
                        )}
                      />
                      {resource.published ? 'Publié' : 'Masqué'}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Modifier la ressource' : 'Ajouter une ressource'}
        description="Organise ton contenu par module, thématique et compétence."
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button
              icon={editing ? 'solar:check-circle-linear' : 'solar:add-circle-linear'}
              type="submit"
              form="resource-form"
              disabled={saving}
            >
              {saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Ajouter la ressource'}
            </Button>
          </>
        }
      >
        <form id="resource-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-section/70 p-1.5">
            {(
              [
                {
                  value: 'file',
                  label: 'Fichier',
                  icon: 'solar:document-add-linear',
                  hint: 'PDF, DOC, PPT…',
                },
                {
                  value: 'link',
                  label: 'Lien externe',
                  icon: 'solar:link-circle-linear',
                  hint: 'YouTube, article…',
                },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setField('kind', option.value)}
                className={cn(
                  'flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition',
                  form.kind === option.value
                    ? 'border-primary bg-white shadow-sm'
                    : 'border-transparent text-grey hover:bg-white/60',
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg',
                    form.kind === option.value
                      ? 'bg-primary/10 text-primary'
                      : 'bg-white text-grey',
                  )}
                >
                  <Icon icon={option.icon} width={17} height={17} />
                </span>
                <span>
                  <span
                    className={cn(
                      'block text-xs font-bold',
                      form.kind === option.value
                        ? 'text-midnight_text'
                        : 'text-grey',
                    )}
                  >
                    {option.label}
                  </span>
                  <span className="block text-[0.65rem] text-grey">
                    {option.hint}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <Field label="Titre" htmlFor="resource-title" required>
            <input
              id="resource-title"
              value={form.title}
              onChange={(event) => setField('title', event.target.value)}
              placeholder="Ex. Support — Les bases du community management"
              className={inputClass}
            />
          </Field>

          <Field label="Description" htmlFor="resource-description" hint="Optionnel — à quoi sert cette ressource ?">
            <textarea
              id="resource-description"
              value={form.description}
              onChange={(event) => setField('description', event.target.value)}
              rows={3}
              placeholder="Quelques mots pour présenter le contenu…"
              className={cn(inputClass, 'resize-none')}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Module" htmlFor="resource-module">
              <input
                id="resource-module"
                list="resource-modules"
                value={form.module}
                onChange={(event) => setField('module', event.target.value)}
                placeholder="Ex. Communication digitale"
                className={inputClass}
              />
              <datalist id="resource-modules">
                {modules.map((module) => (
                  <option key={module} value={module} />
                ))}
              </datalist>
            </Field>

            <Field label="Thématique" htmlFor="resource-theme">
              <input
                id="resource-theme"
                list="resource-themes"
                value={form.theme}
                onChange={(event) => setField('theme', event.target.value)}
                placeholder="Ex. Stratégie de contenu"
                className={inputClass}
              />
              <datalist id="resource-themes">
                {themes.map((theme) => (
                  <option key={theme} value={theme} />
                ))}
              </datalist>
            </Field>

            <Field label="Compétence" htmlFor="resource-skill">
              <input
                id="resource-skill"
                list="resource-skills"
                value={form.skill}
                onChange={(event) => setField('skill', event.target.value)}
                placeholder="Ex. Design graphique"
                className={inputClass}
              />
              <datalist id="resource-skills">
                {skills.map((skill) => (
                  <option key={skill} value={skill} />
                ))}
              </datalist>
            </Field>
          </div>

          {form.kind === 'file' ? (
            <div className="space-y-2">
              <p className="text-[0.8rem] font-semibold text-midnight_text">
                Fichier <span className="text-rose-500">*</span>
              </p>
              {form.fileName ? (
                <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                    <Icon icon="solar:document-text-linear" width={20} height={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-midnight_text">
                      {form.fileName}
                    </p>
                    <p className="mt-0.5 text-[0.65rem] text-grey">
                      {formatFileSize(form.fileSize) || 'Taille inconnue'} · prêt à être associé
                    </p>
                  </div>
                  <IconButton
                    icon="solar:trash-bin-trash-linear"
                    label="Retirer le fichier"
                    tone="danger"
                    onClick={() => {
                      setSelectedFile(null);
                      setField('url', '');
                      setField('fileName', '');
                      setField('fileSize', 0);
                    }}
                  />
                </div>
              ) : (
                <label
                  htmlFor="resource-file"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-section/50 px-4 py-7 text-center transition hover:border-primary hover:bg-primary/[0.03]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                    <Icon icon="solar:upload-linear" width={22} height={22} />
                  </span>
                  <span className="mt-3 text-xs font-bold text-midnight_text">
                    Clique pour choisir un fichier
                  </span>
                  <span className="mt-1 text-[0.68rem] text-grey">
                    PDF, JPG, PNG ou WebP — 5 Mo max.
                  </span>
                  <input
                    id="resource-file"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={onFileChange}
                  />
                </label>
              )}
              <p className="flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-grey">
                <Icon
                  icon="solar:info-circle-linear"
                  width={14}
                  height={14}
                  className="mt-0.5 shrink-0"
                />
                Le fichier est stocké dans le bucket public « portfolio » de Supabase.
                Toute personne disposant de son URL peut y accéder ; ne téléverse pas
                de document confidentiel.
              </p>
            </div>
          ) : (
            <Field
              label="URL du lien"
              htmlFor="resource-url"
              hint="YouTube, article, tutoriel, plateforme de formation…"
              required
            >
              <input
                id="resource-url"
                type="url"
                value={form.url}
                onChange={(event) => setField('url', event.target.value)}
                placeholder="https://…"
                className={inputClass}
              />
            </Field>
          )}

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-section/50 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-midnight_text">
                Afficher sur le portfolio
              </p>
              <p className="mt-0.5 text-[0.68rem] text-grey">
                Les ressources visibles pourront être consultées par les visiteurs.
              </p>
            </div>
            <Toggle
              checked={form.published}
              onChange={(checked) => setField('published', checked)}
              label="Afficher la ressource sur le portfolio"
            />
          </div>

          {formError && (
            <p className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              <Icon icon="solar:danger-circle-linear" width={16} height={16} />
              {formError}
            </p>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Supprimer cette ressource ?"
        description="Cette action est définitive dans la démonstration."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Annuler
            </Button>
            <Button variant="danger" icon="solar:trash-bin-trash-linear" onClick={handleDelete}>
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-grey">
          La ressource{' '}
          <strong className="font-semibold text-midnight_text">
            « {toDelete?.title} »
          </strong>{' '}
          sera retirée de ton espace.
        </p>
      </Modal>
    </div>
  );
}
