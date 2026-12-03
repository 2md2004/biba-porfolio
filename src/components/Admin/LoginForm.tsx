'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { site } from '@/content/site';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import {
  getSupabasePublicEnvironment,
  type SupabasePublicEnvironment,
} from '@/lib/supabase/env';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState<string>(site.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('setup') === '1') {
      setNotice('Configure les variables Supabase dans .env.local avant de te connecter.');
    } else if (params.get('access') === 'denied') {
      setError('Ce compte n’a pas le rôle administrateur requis.');
    }

    let environment: SupabasePublicEnvironment | null;
    try {
      environment = getSupabasePublicEnvironment();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'La configuration Supabase est invalide.',
      );
      return;
    }

    if (!environment) {
      setNotice(
        'Pour activer l’administration, configure les variables Supabase dans .env.local et attribue le rôle admin à ton compte Auth.',
      );
      return;
    }
    setConfigured(true);

    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        if (sessionError?.name === 'AuthSessionMissingError') return;
        if (sessionError) throw new Error(sessionError.message);
        if (!sessionData.session) return;

        const { data, error: authError } = await supabase.auth.getUser();
        if (authError) throw new Error(authError.message);
        if (!data.user) return;

        const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin');
        if (adminError) throw new Error(adminError.message);
        if (isAdmin) {
          router.replace('/admin');
          return;
        }

        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) throw new Error(signOutError.message);
        setError('Ce compte n’a pas le rôle administrateur requis.');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Impossible de vérifier la session.');
      }
    })();
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Renseigne ton e-mail et ton mot de passe.');
      return;
    }
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw new Error(signInError.message);
      if (!data.user) throw new Error('Aucun compte utilisateur n’a été retourné.');

      const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin');
      if (adminError) {
        await supabase.auth.signOut();
        throw new Error(adminError.message);
      }
      if (!isAdmin) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) throw new Error(signOutError.message);
        throw new Error('Ce compte n’a pas le rôle administrateur requis.');
      }

      router.replace('/admin');
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'La connexion a échoué. Réessaie.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="BIBA — Retour à l’accueil">
            <Image
              src="/images/logo/biba-logo.png"
              alt="BIBA"
              width={150}
              height={48}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-grey transition hover:text-primary"
          >
            <Icon icon="solar:alt-arrow-left-linear" width={16} height={16} />
            Retour au portfolio
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[25rem]">
            <div className="mb-8">
             
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-midnight_text sm:text-[2rem]">
                Connexion
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-grey">
                Connecte-toi pour gérer les ressources, les certifications et les réglages du portfolio.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-email"
                  className="text-[0.8rem] font-semibold text-midnight_text"
                >
                  Adresse e-mail
                </label>
                <div className="relative">
                  <Icon
                    icon="solar:letter-linear"
                    width={18}
                    height={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-grey/70"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-3.5 text-sm text-midnight_text outline-none transition placeholder:text-grey/55 focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="ton.email@exemple.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="text-[0.8rem] font-semibold text-midnight_text"
                  >
                    Mot de passe
                  </label>
                 
                </div>
                <div className="relative">
                  <Icon
                    icon="solar:lock-password-linear"
                    width={18}
                    height={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-grey/70"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-11 text-sm text-midnight_text outline-none transition placeholder:text-grey/55 focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-grey transition hover:bg-section hover:text-midnight_text"
                  >
                    <Icon
                      icon={showPassword ? 'solar:eye-closed-linear' : 'solar:eye-linear'}
                      width={18}
                      height={18}
                    />
                  </button>
                </div>
              </div>

              {error && (
                <p className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-600">
                  <Icon icon="solar:danger-circle-linear" width={16} height={16} />
                  {error}
                </p>
              )}

              {notice && (
                <p className="rounded-xl border border-sky-100 bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-sky-800">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !configured}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-sm shadow-primary/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Icon
                      icon="solar:refresh-circle-linear"
                      width={18}
                      height={18}
                      className="animate-spin"
                    />
                    Connexion…
                  </>
                ) : (
                  <>
                    {configured ? 'Se connecter' : 'Supabase à configurer'}
                    <Icon icon="solar:arrow-right-linear" width={18} height={18} />
                  </>
                )}
              </button>
            </form>

          </div>
        </div>
      </div>

      <div className="hidden items-center justify-center bg-[#eaf2ff] px-8 py-12 lg:flex">
        <Image
          src="/images/login/access-account.svg"
          alt="Illustration d’accès sécurisé au compte"
          width={100}
          height={200}
          className="h-auto w-full max-w-[24rem]"
          priority
        />
      </div>

      <div className="flex items-center justify-center bg-[#eaf2ff] px-6 py-10 lg:hidden">
        <Image
          src="/images/login/access-account.svg"
          alt="Illustration d’accès sécurisé au compte"
          width={720}
          height={723}
          className="h-auto w-full max-w-[14rem]"
        />
      </div>
    </div>
  );
}
