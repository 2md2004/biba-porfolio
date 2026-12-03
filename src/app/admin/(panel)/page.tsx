'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useAdminData } from '@/lib/admin/store';
import { getStatusOption } from '@/lib/admin/types';
import { formatDate, formatLongDate, getHostname } from '@/lib/admin/utils';
import { adminPath } from '@/lib/admin/paths';
import { Badge, PageHeader, StatCard } from '@/components/Admin/ui';

const quickActions = [
  {
    href: adminPath('contenu'),
    icon: 'solar:case-minimalistic-linear',
    title: 'Gérer le contenu du site',
    description: 'Projets, compétences, parcours et liens sociaux.',
  },
  {
    href: adminPath('ressources'),
    icon: 'solar:folder-with-files-linear',
    title: 'Ajouter une ressource',
    description: 'Support de cours, document ou lien externe.',
  },
  {
    href: adminPath('certifications'),
    icon: 'solar:medal-ribbon-linear',
    title: 'Ajouter une certification',
    description: 'Attestation, certificat et lien de vérification.',
  },
  {
    href: adminPath('profil'),
    icon: 'solar:user-circle-linear',
    title: 'Mettre à jour mon badge',
    description: 'En poste, en stage, disponible ou freelance.',
  },
];

export default function AdminDashboardPage() {
  const { data, ready } = useAdminData();
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(formatLongDate(new Date()));
  }, []);

  const status = getStatusOption(data.profile.status);
  const publishedResources = data.resources.filter((resource) => resource.published).length;
  const visibleCertifications = data.certifications.filter(
    (certification) => certification.visible,
  ).length;

  const recentResources = [...data.resources]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  const recentCertifications = [...data.certifications]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-grey">
        <Icon
          icon="solar:refresh-circle-linear"
          width={20}
          height={20}
          className="mr-2 animate-spin text-primary"
        />
        Chargement du tableau de bord…
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Vue d’ensemble"
        title="Bonjour, Yaye."
        description="Voici l’état de ton espace. Gère tes ressources, tes certifications et ta disponibilité en quelques clics."
        actions={
          <Link
            href={adminPath('ressources')}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm shadow-primary/25 transition hover:bg-blue-700"
          >
            <Icon icon="solar:add-circle-linear" width={18} height={18} />
            Nouvelle ressource
          </Link>
        }
      />

      {today && (
        <p className="mb-6 -mt-3 flex items-center gap-2 text-xs font-medium capitalize text-grey">
          <Icon icon="solar:calendar-linear" width={15} height={15} />
          {today}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Ressources publiées"
          value={`${publishedResources}/${data.resources.length}`}
          hint={`${data.resources.length} au total`}
          icon="solar:folder-with-files-linear"
        />
        <StatCard
          label="Certifications visibles"
          value={`${visibleCertifications}/${data.certifications.length}`}
          hint={`${data.certifications.length} au total`}
          icon="solar:medal-ribbon-linear"
          tone="violet"
        />
        <StatCard
          label="Badge du profil"
          value={status.shortLabel}
          hint={data.profile.status === 'none' ? 'À configurer' : 'Actif'}
          icon={status.icon}
          tone="green"
        />
        <StatCard
          label="Mode maintenance"
          value={data.settings.maintenance ? 'Activé' : 'Désactivé'}
          hint={data.settings.maintenance ? 'Site en pause' : 'Site en ligne'}
          icon="solar:settings-linear"
          tone={data.settings.maintenance ? 'amber' : 'blue'}
        />
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-border/80 bg-white shadow-service">
            <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-midnight_text">
                  Dernières ressources
                </h2>
                <p className="mt-0.5 text-xs text-grey">
                  Les contenus ajoutés récemment à ton espace.
                </p>
              </div>
              <Link
                href={adminPath('ressources')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition hover:text-blue-700"
              >
                Tout voir
                <Icon icon="solar:alt-arrow-right-linear" width={14} height={14} />
              </Link>
            </div>

            {recentResources.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-medium text-midnight_text">
                  Aucune ressource pour le moment.
                </p>
                <Link
                  href={adminPath('ressources')}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
                >
                  <Icon icon="solar:add-circle-linear" width={15} height={15} />
                  Ajouter ta première ressource
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {recentResources.map((resource) => (
                  <li key={resource.id} className="flex items-center gap-3.5 px-5 py-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon
                        icon={
                          resource.kind === 'file'
                            ? 'solar:document-text-linear'
                            : 'solar:link-circle-linear'
                        }
                        width={19}
                        height={19}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-midnight_text">
                        {resource.title}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-grey">
                        <span>{resource.module || 'Sans module'}</span>
                        <span className="h-1 w-1 rounded-full bg-border" />
                        <span>
                          {resource.kind === 'file'
                            ? resource.fileName || 'Fichier'
                            : getHostname(resource.url) || 'Lien externe'}
                        </span>
                      </p>
                    </div>
                    <div className="hidden shrink-0 text-right sm:block">
                      <Badge tone={resource.published ? 'green' : 'slate'}>
                        {resource.published ? 'Publié' : 'Masqué'}
                      </Badge>
                      <p className="mt-1 text-[0.65rem] text-grey">
                        {formatDate(resource.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-midnight_text">Actions rapides</h2>
              <span className="text-xs text-grey">Raccourcis</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group rounded-xl border border-border/80 bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-service"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon icon={action.icon} width={18} height={18} />
                  </span>
                  <p className="mt-3 text-xs font-bold text-midnight_text">
                    {action.title}
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-relaxed text-grey">
                    {action.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-midnight_text">Mon badge</h2>
              <Link
                href={adminPath('profil')}
                className="text-xs font-semibold text-primary transition hover:text-blue-700"
              >
                Modifier
              </Link>
            </div>

            <div className="mt-4 flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white">
                YB
              </span>
              <div>
                <p className="text-sm font-bold text-midnight_text">Yaye Abibatou Bâ</p>
                <p className="text-xs text-grey">Référente digitale</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border/70 bg-section/70 p-3">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-grey">
                Statut affiché
              </p>
              <div className="mt-2">
                {data.profile.status === 'none' ? (
                  <span className="text-xs font-medium text-grey">
                    Aucun badge pour le moment.
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold ${status.color}`}
                  >
                    <Icon icon={status.icon} width={13} height={13} />
                    {status.label}
                  </span>
                )}
              </div>
              {data.profile.statusDetail && (
                <p className="mt-2 text-xs text-grey">{data.profile.statusDetail}</p>
              )}
            </div>

            <Link
              href={adminPath('profil')}
              className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-border text-xs font-semibold text-midnight_text transition hover:border-primary hover:text-primary"
            >
              Gérer mon badge
              <Icon icon="solar:arrow-right-linear" width={14} height={14} />
            </Link>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-midnight_text">Certifications</h2>
              <Link
                href={adminPath('certifications')}
                className="text-xs font-semibold text-primary transition hover:text-blue-700"
              >
                Gérer
              </Link>
            </div>

            {recentCertifications.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-grey">
                Aucune certification ajoutée pour l’instant.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentCertifications.map((certification) => (
                  <li key={certification.id} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                      <Icon icon="solar:medal-ribbon-linear" width={16} height={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-xs font-semibold leading-snug text-midnight_text">
                        {certification.title}
                      </p>
                      <p className="mt-0.5 text-[0.68rem] text-grey">
                        {certification.issuer}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex items-center justify-between rounded-xl bg-section/70 px-3 py-2.5">
              <span className="text-[0.7rem] text-grey">Affichées sur le site</span>
              <Badge tone={visibleCertifications > 0 ? 'violet' : 'slate'}>
                {visibleCertifications}
              </Badge>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 shadow-service ${
              data.settings.maintenance
                ? 'border-amber-200 bg-amber-50'
                : 'border-border/80 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-midnight_text">Mode maintenance</h2>
                <p className="mt-1 text-xs leading-relaxed text-grey">
                  {data.settings.maintenance
                    ? 'Le portfolio est actuellement en pause.'
                    : 'Le portfolio est en ligne normalement.'}
                </p>
              </div>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  data.settings.maintenance
                    ? 'bg-amber-100 text-amber-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                <Icon
                  icon={
                    data.settings.maintenance
                      ? 'solar:pause-circle-linear'
                      : 'solar:check-circle-linear'
                  }
                  width={19}
                  height={19}
                />
              </span>
            </div>
            <Link
              href={adminPath('maintenance')}
              className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-white text-xs font-semibold text-midnight_text transition hover:border-primary hover:text-primary"
            >
              Configurer
              <Icon icon="solar:arrow-right-linear" width={14} height={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
