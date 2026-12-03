'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useAdminData } from '@/lib/admin/store';
import type {
  Certification,
  CertificationInput,
} from '@/lib/admin/types';
import { removePortfolioFileIfUnreferenced } from '@/lib/admin/storage';
import { cn, formatDate, formatFileSize, getHostname } from '@/lib/admin/utils';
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

const emptyForm: CertificationInput = {
  title: '',
  issuer: '',
  obtainedOn: '',
  verificationUrl: '',
  fileUrl: '',
  fileName: '',
  fileSize: 0,
  visible: true,
};

export default function AdminCertificationsPage() {
  const {
    data,
    addCertification,
    updateCertification,
    deleteCertification,
    toggleCertification,
    uploadPortfolioFile,
  } = useAdminData();
  const toast = useToast();

  const [form, setForm] = useState<CertificationInput>(emptyForm);
  const [editing, setEditing] = useState<Certification | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [toDelete, setToDelete] = useState<Certification | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (certification: Certification) => {
    setEditing(certification);
    setForm({
      title: certification.title,
      issuer: certification.issuer,
      obtainedOn: certification.obtainedOn,
      verificationUrl: certification.verificationUrl,
      fileUrl: certification.fileUrl,
      fileName: certification.fileName,
      fileSize: certification.fileSize,
      visible: certification.visible,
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

  const setField = <K extends keyof CertificationInput>(
    key: K,
    value: CertificationInput[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setFormError('Le nom de la certification est obligatoire.');
      return;
    }
    if (!form.issuer.trim()) {
      setFormError('L’organisme émetteur est obligatoire.');
      return;
    }
    if (!form.obtainedOn) {
      setFormError('La date d’obtention est obligatoire.');
      return;
    }

    setSaving(true);
    let uploadedUrl: string | null = null;
    try {
      const uploaded = selectedFile
        ? await uploadPortfolioFile(selectedFile, 'certifications')
        : null;
      uploadedUrl = uploaded?.url ?? null;
      const payload: CertificationInput = {
        ...form,
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        verificationUrl: form.verificationUrl.trim(),
        fileUrl: uploaded?.url ?? form.fileUrl,
        fileName: uploaded?.fileName ?? form.fileName,
        fileSize: uploaded?.fileSize ?? form.fileSize,
      };

      if (editing) {
        await updateCertification(editing.id, payload);
        toast('Certification mise à jour.');
      } else {
        await addCertification(payload);
        toast('Certification ajoutée.');
      }
      uploadedUrl = null;
      closeForm();
    } catch (cause) {
      let details =
        cause instanceof Error
          ? cause.message
          : 'La certification n’a pas pu être enregistrée.';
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
      await deleteCertification(toDelete.id);
      toast('Certification supprimée.', 'info');
      setToDelete(null);
    } catch (cause) {
      setPageError(cause instanceof Error ? cause.message : 'La certification n’a pas pu être supprimée.');
    }
  };

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setSelectedFile(file);
    setForm((current) => ({
      ...current,
      fileUrl: '',
      fileName: file.name,
      fileSize: file.size,
    }));
  };

  const visibleCount = data.certifications.filter(
    (certification) => certification.visible,
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow="Preuves & diplômes"
        title="Certifications"
        description="Ajoute tes certifications, joins les attestations et choisis celles qui apparaissent sur ton portfolio."
        actions={
          <Button icon="solar:add-circle-linear" onClick={openCreate}>
            Ajouter une certification
          </Button>
        }
      />

      {pageError && (
        <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {pageError}
        </p>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-white px-4 py-3 shadow-service">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Icon icon="solar:medal-ribbon-linear" width={19} height={19} />
        </span>
        <p className="text-xs text-grey">
          <strong className="font-semibold text-midnight_text">
            {data.certifications.length}
          </strong>{' '}
          certification{data.certifications.length > 1 ? 's' : ''} enregistrée
          {data.certifications.length > 1 ? 's' : ''}
        </p>
        <span className="hidden h-1 w-1 rounded-full bg-border sm:block" />
        <p className="text-xs text-grey">
          <strong className="font-semibold text-midnight_text">{visibleCount}</strong>{' '}
          affichée{visibleCount > 1 ? 's' : ''} sur le portfolio
        </p>
        <span className="ml-auto">
          <Badge tone="violet" icon="solar:eye-linear">
            Visibilité contrôlée
          </Badge>
        </span>
      </div>

      {data.certifications.length === 0 ? (
        <EmptyState
          icon="solar:medal-ribbon-linear"
          title="Aucune certification pour l’instant"
          description="Ajoute une certification obtenue, joins ton attestation et indique la date d’obtention. Tu choisiras ensuite si elle apparaît sur le portfolio."
          action={
            <Button icon="solar:add-circle-linear" onClick={openCreate}>
              Ajouter ma première certification
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.certifications.map((certification) => (
            <article
              key={certification.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-white shadow-service transition hover:border-primary/25"
            >
              <div className="relative h-28 overflow-hidden bg-gradient-to-br from-[#102d47] to-[#2f73f2]">
                <span className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
                <span className="absolute -bottom-12 -left-8 h-28 w-28 rounded-full bg-[#46c4ff]/20" />
                <div className="relative flex h-full items-center justify-between px-5">
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.22em] text-white/50">
                      Certification
                    </p>
                    <p className="mt-1 line-clamp-2 max-w-[13rem] text-sm font-bold leading-snug text-white">
                      {certification.title}
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur">
                    <Icon icon="solar:medal-ribbon-linear" width={24} height={24} />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={certification.visible ? 'violet' : 'slate'}>
                    {certification.visible ? 'Sur le portfolio' : 'Masquée'}
                  </Badge>
                  <Badge tone="slate" icon="solar:calendar-linear">
                    {formatDate(certification.obtainedOn)}
                  </Badge>
                </div>

                <p className="mt-3 text-xs font-semibold text-midnight_text">
                  {certification.issuer}
                </p>

                {certification.fileName ? (
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-border/70 bg-section/60 px-3 py-2">
                    <Icon
                      icon="solar:document-text-linear"
                      width={17}
                      height={17}
                      className="shrink-0 text-primary"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[0.68rem] font-semibold text-midnight_text">
                        {certification.fileName}
                      </p>
                      <p className="text-[0.62rem] text-grey">
                        {formatFileSize(certification.fileSize) || 'Attestation'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 flex items-center gap-1.5 text-[0.68rem] text-grey">
                    <Icon icon="solar:paperclip-linear" width={14} height={14} />
                    Aucune attestation jointe
                  </p>
                )}

                {certification.verificationUrl && (
                  <a
                    href={certification.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 truncate text-[0.68rem] font-semibold text-primary transition hover:text-blue-700"
                  >
                    <Icon icon="solar:link-circle-linear" width={14} height={14} />
                    Vérifier sur {getHostname(certification.verificationUrl)}
                    <Icon icon="solar:arrow-right-up-linear" width={12} height={12} />
                  </a>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-4">
                  {certification.fileUrl ? (
                    <a
                      href={certification.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ouvrir ${certification.fileName}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-grey transition hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                    >
                      <Icon icon="solar:download-minimalistic-linear" width={17} height={17} />
                    </a>
                  ) : <span />}
                  <Toggle
                    checked={certification.visible}
                    onChange={() => {
                      setPageError('');
                      void toggleCertification(certification.id).then(
                        () =>
                          toast(
                            certification.visible
                              ? 'Certification masquée du portfolio.'
                              : 'Certification affichée sur le portfolio.',
                            'info',
                          ),
                        (cause: unknown) =>
                          setPageError(
                            cause instanceof Error
                              ? cause.message
                              : 'La visibilité n’a pas pu être modifiée.',
                          ),
                      );
                    }}
                    label={`Visibilité de ${certification.title}`}
                  />
                  <div className="flex items-center gap-1">
                    <IconButton
                      icon="solar:pen-linear"
                      label={`Modifier ${certification.title}`}
                      tone="primary"
                      onClick={() => openEdit(certification)}
                    />
                    <IconButton
                      icon="solar:trash-bin-trash-linear"
                      label={`Supprimer ${certification.title}`}
                      tone="danger"
                      onClick={() => setToDelete(certification)}
                    />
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
        title={editing ? 'Modifier la certification' : 'Ajouter une certification'}
        description="Renseigne les informations et joins l’attestation si tu l’as."
        footer={
          <>
            <Button variant="secondary" onClick={closeForm}>
              Annuler
            </Button>
            <Button
              icon={editing ? 'solar:check-circle-linear' : 'solar:add-circle-linear'}
              type="submit"
              form="certification-form"
              disabled={saving}
            >
              {saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Ajouter la certification'}
            </Button>
          </>
        }
      >
        <form
          id="certification-form"
          onSubmit={handleSubmit}
          className="space-y-5"
          noValidate
        >
          <Field label="Nom de la certification" htmlFor="cert-title" required>
            <input
              id="cert-title"
              value={form.title}
              onChange={(event) => setField('title', event.target.value)}
              placeholder="Ex. Certification en communication digitale"
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Organisme émetteur" htmlFor="cert-issuer" required>
              <input
                id="cert-issuer"
                value={form.issuer}
                onChange={(event) => setField('issuer', event.target.value)}
                placeholder="Ex. Sonatel Academy"
                className={inputClass}
              />
            </Field>

            <Field label="Date d’obtention" htmlFor="cert-date" required>
              <input
                id="cert-date"
                type="date"
                value={form.obtainedOn}
                onChange={(event) => setField('obtainedOn', event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <Field
            label="Lien de vérification"
            htmlFor="cert-url"
            hint="Facultatif — page officielle permettant de vérifier le certificat."
          >
            <div className="relative">
              <Icon
                icon="solar:link-circle-linear"
                width={18}
                height={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-grey/70"
              />
              <input
                id="cert-url"
                type="url"
                value={form.verificationUrl}
                onChange={(event) => setField('verificationUrl', event.target.value)}
                placeholder="https://…"
                className={cn(inputClass, 'pl-10')}
              />
            </div>
          </Field>

          <div className="space-y-2">
            <p className="text-[0.8rem] font-semibold text-midnight_text">
              Attestation ou certificat
            </p>

            {form.fileName ? (
              <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                  <Icon icon="solar:diploma-linear" width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-midnight_text">
                    {form.fileName}
                  </p>
                  <p className="mt-0.5 text-[0.65rem] text-grey">
                    {formatFileSize(form.fileSize) || 'Taille inconnue'}
                  </p>
                </div>
                <IconButton
                  icon="solar:trash-bin-trash-linear"
                  label="Retirer l’attestation"
                  tone="danger"
                  onClick={() => {
                    setSelectedFile(null);
                    setField('fileUrl', '');
                    setField('fileName', '');
                    setField('fileSize', 0);
                  }}
                />
              </div>
            ) : (
              <label
                htmlFor="cert-file"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-section/50 px-4 py-7 text-center transition hover:border-primary hover:bg-primary/[0.03]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <Icon icon="solar:upload-linear" width={22} height={22} />
                </span>
                <span className="mt-3 text-xs font-bold text-midnight_text">
                  Joindre une attestation
                </span>
                <span className="mt-1 text-[0.68rem] text-grey">
                  PDF, JPG, PNG ou WebP — 5 Mo max.
                </span>
                <input
                  id="cert-file"
                  type="file"
                  className="sr-only"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  onChange={onFileChange}
                />
              </label>
            )}
          </div>
          <p className="text-[0.68rem] leading-relaxed text-grey">
            Les attestations sont stockées dans le bucket public « portfolio ».
            Leur URL permet d’y accéder ; ne joins pas de document confidentiel.
          </p>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-section/50 px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-midnight_text">
                Afficher sur le portfolio
              </p>
              <p className="mt-0.5 text-[0.68rem] text-grey">
                Seules les certifications sélectionnées seront visibles.
              </p>
            </div>
            <Toggle
              checked={form.visible}
              onChange={(checked) => setField('visible', checked)}
              label="Afficher la certification sur le portfolio"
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
        title="Supprimer cette certification ?"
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
          La certification{' '}
          <strong className="font-semibold text-midnight_text">
            « {toDelete?.title} »
          </strong>{' '}
          sera retirée de ton espace.
        </p>
      </Modal>
    </div>
  );
}
