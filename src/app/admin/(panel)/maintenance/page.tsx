'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useAdminData } from '@/lib/admin/store';
import { site } from '@/content/site';
import { cn } from '@/lib/admin/utils';
import {
  Badge,
  Button,
  Field,
  PageHeader,
  Toggle,
  inputClass,
  useToast,
} from '@/components/Admin/ui';

export default function AdminMaintenancePage() {
  const { data, updateSettings } = useAdminData();
  const toast = useToast();

  const [maintenance, setMaintenance] = useState(data.settings.maintenance);
  const [message, setMessage] = useState(data.settings.message);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setMaintenance(data.settings.maintenance);
    setMessage(data.settings.message);
  }, [data.settings.maintenance, data.settings.message]);

  const hasChanges =
    maintenance !== data.settings.maintenance || message !== data.settings.message;

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await updateSettings({ maintenance, message: message.trim() });
      toast(
        maintenance
          ? 'Mode maintenance activé.'
          : 'Mode maintenance désactivé.',
        maintenance ? 'info' : 'success',
      );
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : 'Les réglages n’ont pas pu être enregistrés.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Disponibilité du site"
        title="Mode maintenance"
        description="Mets le portfolio en pause pendant une mise à jour, sans perdre accès à ton espace d’administration."
      />

      {saveError && (
        <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {saveError}
        </p>
      )}

      <div
        className={cn(
          'mb-6 flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3.5 shadow-service',
          data.settings.maintenance
            ? 'border-amber-200 bg-amber-50'
            : 'border-emerald-200 bg-emerald-50',
        )}
      >
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            data.settings.maintenance
              ? 'bg-amber-100 text-amber-600'
              : 'bg-emerald-100 text-emerald-600',
          )}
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
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'text-sm font-bold',
              data.settings.maintenance ? 'text-amber-900' : 'text-emerald-900',
            )}
          >
            {data.settings.maintenance
              ? 'Le portfolio est actuellement en maintenance.'
              : 'Le portfolio est actuellement en ligne.'}
          </p>
          <p
            className={cn(
              'mt-0.5 text-xs',
              data.settings.maintenance ? 'text-amber-700' : 'text-emerald-700',
            )}
          >
            {data.settings.maintenance
              ? 'Les visiteurs voient la page de maintenance. Toi, tu gardes accès à l’admin.'
              : 'Toutes les sections du portfolio sont accessibles normalement.'}
          </p>
        </div>
        <Badge
          tone={data.settings.maintenance ? 'amber' : 'green'}
          icon={data.settings.maintenance ? 'solar:pause-circle-linear' : 'solar:eye-linear'}
        >
          {data.settings.maintenance ? 'Maintenance active' : 'Site en ligne'}
        </Badge>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                    maintenance
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-section text-grey',
                  )}
                >
                  <Icon
                    icon={maintenance ? 'solar:pause-circle-linear' : 'solar:play-circle-linear'}
                    width={22}
                    height={22}
                  />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-midnight_text">
                    Activer le mode maintenance
                  </h2>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-grey">
                    Le site public affichera une page d’attente avec ton message.
                    L’accès admin reste disponible.
                  </p>
                </div>
              </div>
              <Toggle
                checked={maintenance}
                onChange={setMaintenance}
                label="Activer le mode maintenance"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service sm:p-6">
            <Field
              label="Message affiché aux visiteurs"
              htmlFor="maintenance-message"
              hint={`${message.length}/240 caractères.`}
            >
              <textarea
                id="maintenance-message"
                value={message}
                maxLength={240}
                rows={4}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Le portfolio revient très bientôt…"
                className={cn(inputClass, 'resize-none')}
              />
            </Field>

            <div className="mt-4 rounded-xl border border-border/70 bg-section/50 px-3.5 py-2.5">
              <p className="flex items-start gap-2 text-[0.7rem] leading-relaxed text-grey">
                <Icon
                  icon="solar:lightbulb-linear"
                  width={15}
                  height={15}
                  className="mt-0.5 shrink-0 text-amber-500"
                />
                Reste sobre et rassurant : indique pourquoi le site est en pause
                et quand il revient, si tu le sais.
              </p>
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
                  setMaintenance(data.settings.maintenance);
                  setMessage(data.settings.message);
                }}
                disabled={!hasChanges || saving}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                icon="solar:check-circle-linear"
                disabled={!hasChanges || saving}
              >
                Enregistrer
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-white p-5 shadow-service sm:p-6">
            <h2 className="text-sm font-bold text-midnight_text">
              Ce que fait le mode maintenance
            </h2>
            <ul className="mt-4 space-y-3">
              {[
                {
                  icon: 'solar:lock-keyhole-linear',
                  title: 'Le portfolio public est mis en pause',
                  text: 'Les visiteurs ne peuvent plus parcourir les sections du site.',
                },
                {
                  icon: 'solar:monitor-smartphone-linear',
                  title: 'Une page d’attente est affichée',
                  text: 'Ton message et l’identité BIBA restent visibles.',
                },
                {
                  icon: 'solar:user-check-linear',
                  title: 'L’admin reste accessible',
                  text: 'Tu peux continuer à préparer le contenu pendant la maintenance.',
                },
              ].map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon icon={item.icon} width={16} height={16} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-midnight_text">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[0.7rem] leading-relaxed text-grey">
                      {item.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-2xl border border-border/80 bg-white p-5 shadow-service">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-midnight_text">
                Aperçu de la page
              </h2>
              <Badge tone={maintenance ? 'amber' : 'green'}>
                {maintenance ? 'Maintenance' : 'En ligne'}
              </Badge>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-border/70 bg-section/40">
              <div className="flex items-center gap-1.5 border-b border-border/70 bg-white px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-rose-300" />
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                <span className="ml-2 flex-1 truncate rounded-md bg-section px-2 py-0.5 text-[0.6rem] text-grey">
                  biba-portfolio.com
                </span>
              </div>

              <div className="relative flex min-h-[19rem] flex-col items-center justify-center overflow-hidden bg-white px-5 py-8 text-center">
                <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/5" />
                <span className="absolute -bottom-10 -left-10 h-24 w-24 rounded-full bg-primary/5" />

                <span
                  className={cn(
                    'relative flex h-12 w-12 items-center justify-center rounded-2xl',
                    maintenance
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-emerald-100 text-emerald-600',
                  )}
                >
                  <Icon
                    icon={
                      maintenance
                        ? 'solar:settings-linear'
                        : 'solar:check-circle-linear'
                    }
                    width={24}
                    height={24}
                  />
                </span>

                <p className="relative mt-4 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                  BIBA
                </p>
                <h3 className="relative mt-2 text-base font-bold leading-snug text-midnight_text">
                  {maintenance ? 'Le site revient bientôt.' : 'Le portfolio est en ligne.'}
                </h3>
                <p className="relative mt-2 line-clamp-4 max-w-[15rem] text-[0.7rem] leading-relaxed text-grey">
                  {maintenance
                    ? message || 'Le portfolio est en cours de mise à jour.'
                    : 'Les visiteurs accèdent normalement à toutes les sections du portfolio.'}
                </p>

                <div className="relative mt-4 flex items-center gap-1.5 text-[0.6rem] text-grey/70">
                  <Icon icon="solar:letter-linear" width={12} height={12} />
                  {site.email}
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
              Aperçu indicatif. L’application réelle du mode maintenance au site
              public est synchronisée avec la table Supabase « profil ».
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
