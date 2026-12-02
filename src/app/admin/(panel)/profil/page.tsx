'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { useAdminData } from '@/lib/admin/store';
import {
  getStatusOption,
  statusOptions,
  type EmploymentStatus,
} from '@/lib/admin/types';
import { site } from '@/content/site';
import { cn } from '@/lib/admin/utils';
import {
  Badge,
  Button,
  Field,
  PageHeader,
  inputClass,
  useToast,
} from '@/components/Admin/ui';

export default function AdminProfilePage() {
  const { data, updateProfile } = useAdminData();
  const toast = useToast();

  const [status, setStatus] = useState<EmploymentStatus>(data.profile.status);
  const [detail, setDetail] = useState(data.profile.statusDetail);

  useEffect(() => {
    setStatus(data.profile.status);
    setDetail(data.profile.statusDetail);
  }, [data.profile.status, data.profile.statusDetail]);

  const selected = getStatusOption(status);
  const hasChanges =
    status !== data.profile.status || detail !== data.profile.statusDetail;

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateProfile({ status, statusDetail: detail.trim() });
    toast('Badge du profil mis à jour.');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Présence en ligne"
        title="Profil & badge"
        description="Choisis le statut affiché sur ton portfolio : en poste, en stage, disponible ou disponible en freelance."
      />

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service sm:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-section">
                <Image
                  src="/images/hero/biba.jpg"
                  alt={site.fullName}
                  fill
                  sizes="64px"
                  className="object-cover object-top"
                />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-midnight_text">
                  {site.fullName}
                </h2>
                <p className="mt-0.5 text-sm text-grey">{site.role}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-grey">
                  <span className="inline-flex items-center gap-1">
                    <Icon icon="solar:map-point-linear" width={13} height={13} />
                    {site.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Icon icon="solar:letter-linear" width={13} height={13} />
                    {site.email}
                  </span>
                </div>
              </div>
              <Badge tone="blue" icon="solar:user-check-linear">
                Profil public
              </Badge>
            </div>
            <p className="mt-4 rounded-xl bg-section/70 px-3.5 py-2.5 text-[0.72rem] leading-relaxed text-grey">
              Ces informations proviennent de ton portfolio. La photo et les
              coordonnées se modifient directement dans le contenu du site.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service sm:p-6">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-midnight_text">
                Choisir mon badge
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-grey">
                Le badge apparaît à côté de ton nom sur le portfolio. Un seul
                statut peut être actif à la fois.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {statusOptions.map((option) => {
                const active = status === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setStatus(option.value)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border p-3.5 text-left transition',
                      active
                        ? 'border-primary bg-primary/[0.04] shadow-sm ring-1 ring-primary/20'
                        : 'border-border/80 bg-white hover:border-primary/40 hover:bg-section/50',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-primary text-white' : 'bg-section text-grey',
                      )}
                    >
                      <Icon icon={option.icon} width={18} height={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'text-xs font-bold',
                            active ? 'text-primary' : 'text-midnight_text',
                          )}
                        >
                          {option.label}
                        </span>
                        <span
                          className={cn(
                            'flex h-4 w-4 items-center justify-center rounded-full border',
                            active
                              ? 'border-primary bg-primary text-white'
                              : 'border-border bg-white',
                          )}
                        >
                          {active && (
                            <Icon icon="solar:check-read-linear" width={11} height={11} />
                          )}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[0.68rem] leading-relaxed text-grey">
                        {option.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <Field
                label="Précision affichée sous le badge"
                htmlFor="status-detail"
                hint={`${detail.length}/90 caractères — facultatif.`}
              >
                <input
                  id="status-detail"
                  value={detail}
                  maxLength={90}
                  onChange={(event) => setDetail(event.target.value)}
                  placeholder="Ex. Disponible à partir de janvier 2027"
                  className={inputClass}
                  disabled={status === 'none'}
                />
              </Field>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-white p-4 shadow-service">
            <p className="text-xs text-grey">
              {hasChanges
                ? 'Des modifications ne sont pas encore enregistrées.'
                : 'Tout est à jour.'}
            </p>
            <div className="flex items-center gap-2.5">
              <Button
                variant="secondary"
                onClick={() => {
                  setStatus(data.profile.status);
                  setDetail(data.profile.statusDetail);
                }}
                disabled={!hasChanges}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                icon="solar:check-circle-linear"
                disabled={!hasChanges}
              >
                Enregistrer le badge
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-midnight_text">
                Aperçu sur le portfolio
              </h2>
              <Icon icon="solar:eye-linear" width={17} height={17} className="text-grey" />
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-border/70 bg-section/50">
              <div className="relative h-28 bg-gradient-to-br from-[#102d47] via-[#173f6b] to-[#2f73f2]">
                <span className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/10" />
                <span className="absolute -bottom-10 left-6 h-24 w-24 rounded-full bg-[#46c4ff]/20" />
                <span className="absolute inset-0 dot-grid opacity-10" />
              </div>
              <div className="relative px-4 pb-4">
                <span className="relative -mt-8 block h-16 w-16 overflow-hidden rounded-2xl border-4 border-white bg-section shadow-sm">
                  <Image
                    src="/images/hero/biba.jpg"
                    alt={site.fullName}
                    fill
                    sizes="64px"
                    className="object-cover object-top"
                  />
                </span>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-midnight_text">{site.fullName}</p>
                  {status !== 'none' && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.62rem] font-bold',
                        selected.color,
                      )}
                    >
                      <span className={cn('h-1.5 w-1.5 rounded-full', selected.dot)} />
                      {selected.label}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[0.72rem] text-grey">
                  {site.role} — {site.location}
                </p>
                {status !== 'none' && detail.trim() && (
                  <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[0.68rem] font-medium text-grey shadow-sm">
                    {detail.trim()}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-white px-2 py-0.5 text-[0.6rem] font-medium text-grey shadow-sm">
                    Design graphique
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[0.6rem] font-medium text-grey shadow-sm">
                    Communication digitale
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-grey">
              <Icon
                icon="solar:info-circle-linear"
                width={14}
                height={14}
                className="mt-0.5 shrink-0"
              />
              Aperçu indicatif. Le badge sera intégré au hero et à la carte de
              présentation lors du branchement.
            </p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <h2 className="text-sm font-bold text-midnight_text">
              Statut actuellement en ligne
            </h2>
            <div className="mt-3 rounded-xl border border-border/70 bg-section/60 p-3">
              {data.profile.status === 'none' ? (
                <p className="text-xs text-grey">
                  Aucun badge n’est affiché sur le portfolio.
                </p>
              ) : (
                <div>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold',
                      getStatusOption(data.profile.status).color,
                    )}
                  >
                    <Icon
                      icon={getStatusOption(data.profile.status).icon}
                      width={13}
                      height={13}
                    />
                    {getStatusOption(data.profile.status).label}
                  </span>
                  {data.profile.statusDetail && (
                    <p className="mt-2 text-[0.7rem] text-grey">
                      {data.profile.statusDetail}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
