'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { adminAuth } from '@/lib/admin/store';
import { cn } from '@/lib/admin/utils';
import { useAdminData } from '@/lib/admin/store';
import { ADMIN_BASE_PATH, adminPath } from '@/lib/admin/paths';

const navigation = [
  {
    label: 'Tableau de bord',
    href: ADMIN_BASE_PATH,
    icon: 'solar:widget-5-linear',
    exact: true,
  },
  {
    label: 'Messages',
    href: adminPath('messages'),
    icon: 'solar:letter-linear',
  },
  {
    label: 'Contenu du site',
    href: adminPath('contenu'),
    icon: 'solar:case-minimalistic-linear',
  },
  {
    label: 'Ressources',
    href: adminPath('ressources'),
    icon: 'solar:folder-with-files-linear',
  },
  {
    label: 'Certifications',
    href: adminPath('certifications'),
    icon: 'solar:medal-ribbon-linear',
  },
  {
    label: 'Profil & badge',
    href: adminPath('profil'),
    icon: 'solar:user-circle-linear',
  },
  {
    label: 'Maintenance',
    href: adminPath('maintenance'),
    icon: 'solar:settings-linear',
  },
];

const pageTitles: Record<string, string> = {
  [ADMIN_BASE_PATH]: 'Tableau de bord',
  [adminPath('messages')]: 'Messages',
  [adminPath('contenu')]: 'Contenu du site',
  [adminPath('ressources')]: 'Ressources',
  [adminPath('certifications')]: 'Certifications',
  [adminPath('profil')]: 'Profil & badge',
  [adminPath('maintenance')]: 'Maintenance',
};

export default function AdminShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { ready } = useAdminData();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const logout = async () => {
    setLogoutError('');
    try {
      await adminAuth.signOut();
      router.replace(adminPath('login'));
      router.refresh();
    } catch (cause) {
      setLogoutError(
        cause instanceof Error ? cause.message : 'La déconnexion a échoué.',
      );
    }
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const currentTitle =
    pageTitles[pathname] ??
    pageTitles[pathname.replace(/^\/admin(?=$|\/)/, ADMIN_BASE_PATH)] ??
    'Administration';

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-midnight_text">
      {menuOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-midnight_text/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[17.5rem] flex-col border-r border-border/70 bg-white transition-transform duration-300 lg:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-border/70 px-5 py-5">
          <Link href={ADMIN_BASE_PATH} className="flex items-center gap-3" aria-label="Admin BIBA">
            <Image
              src="/images/logo/biba-logo.png"
              alt="BIBA"
              width={150}
              height={48}
              className="h-8 w-auto"
            />
            <span className="rounded-md bg-primary/10 px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-primary">
              Admin
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
            className="rounded-lg p-1.5 text-grey transition hover:bg-section hover:text-midnight_text lg:hidden"
          >
            <Icon icon="solar:close-circle-linear" width={24} height={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-6">
          <p className="px-3 pb-2 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-grey/70">
            Pilotage
          </p>
          <ul className="space-y-1">
            {navigation.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                      active
                        ? 'bg-primary text-white shadow-sm shadow-primary/25'
                        : 'text-grey hover:bg-section hover:text-midnight_text',
                    )}
                  >
                    <Icon icon={item.icon} width={20} height={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-7 rounded-2xl border border-primary/15 bg-primary/[0.04] p-3.5">
            <div className="flex items-center gap-2 text-primary">
              <Icon icon="solar:info-circle-linear" width={17} height={17} />
              <span className="text-xs font-bold">Base de données</span>
            </div>
            <p className="mt-1.5 text-[0.72rem] leading-relaxed text-grey">
              {ready
                ? 'Les contenus sont synchronisés avec Supabase.'
                : 'Connexion sécurisée à Supabase…'}
            </p>
          </div>
        </nav>

        <div className="border-t border-border/70 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-grey transition hover:bg-section hover:text-midnight_text"
          >
            <Icon icon="solar:global-linear" width={20} height={20} />
            Voir le portfolio
            <Icon
              icon="solar:arrow-right-up-linear"
              width={14}
              height={14}
              className="ml-auto"
            />
          </Link>

          <div className="mt-2 flex items-center gap-3 rounded-xl bg-section px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              YB
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-midnight_text">
                {userEmail || 'Administratrice'}
              </p>
              <p className="truncate text-[0.68rem] text-grey">Administratrice</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Se déconnecter"
              title="Se déconnecter"
              className="rounded-lg p-1.5 text-grey transition hover:bg-white hover:text-rose-500"
            >
              <Icon icon="solar:logout-2-linear" width={18} height={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[17.5rem]">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-white/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Ouvrir le menu"
                className="rounded-lg p-2 text-midnight_text transition hover:bg-section lg:hidden"
              >
                <Icon icon="solar:hamburger-menu-linear" width={22} height={22} />
              </button>
              <div className="min-w-0">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-primary">
                  Espace admin
                </p>
                <h2 className="truncate text-sm font-bold text-midnight_text">
                  {currentTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[0.68rem] font-bold text-emerald-700 sm:inline-flex">
                <Icon icon="solar:shield-check-linear" width={14} height={14} />
                Supabase
              </span>
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-white px-3 text-xs font-semibold text-midnight_text transition hover:border-primary hover:text-primary"
              >
                <Icon icon="solar:global-linear" width={16} height={16} />
                <span className="hidden sm:inline">Voir le site</span>
                <Icon icon="solar:arrow-right-up-linear" width={13} height={13} />
              </Link>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-midnight_text text-[0.7rem] font-bold text-white">
                YB
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[75rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {logoutError && (
            <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {logoutError}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
