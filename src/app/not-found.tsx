import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import { getImgPath } from '@/utils/image';
import {
  getPortfolioContent,
  getPortfolioRuntimeSettings,
  getVisiblePortfolioNavigation,
} from '@/lib/portfolio/content';

export const metadata: Metadata = {
  title: 'Page introuvable',
};

export default async function NotFound() {
  const [content, runtime] = await Promise.all([
    getPortfolioContent(),
    getPortfolioRuntimeSettings(),
  ]);
  const navigation = getVisiblePortfolioNavigation(
    content,
    runtime.certifications.length,
  );

  return (
    <>
      <Header site={content.site} navigation={navigation} />
      <main id="contenu">
        <section className="bg-white pb-20 pt-40 dark:bg-darkmode">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="-mx-4 flex flex-wrap items-center">
              <div className="w-full px-4 md:w-5/12 lg:w-6/12">
                <div className="relative mx-auto max-w-[357px] text-center">
                  <Image
                    src={getImgPath('/images/svgs/404.svg')}
                    alt="Page introuvable"
                    width={357}
                    height={380}
                    className="mx-auto h-auto max-w-full"
                  />
                </div>
              </div>
              <div className="w-full px-4 md:w-7/12 lg:w-6/12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                  Erreur 404
                </p>
                <h1 className="mt-4 text-3xl font-bold text-midnight_text dark:text-white sm:text-4xl">
                  Cette page n’existe pas.
                </h1>
                <p className="mt-4 max-w-md text-base leading-relaxed text-grey dark:text-white/60">
                  Le lien est peut-être incomplet, ou la page a été déplacée.
                  Revenez à l’accueil pour découvrir le portfolio de BIBA.
                </p>
                <Link
                  href="/"
                  className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-3 font-medium text-white transition hover:bg-blue-700"
                >
                  <Icon icon="solar:alt-arrow-left-linear" width="18" height="18" />
                  Retour à l’accueil
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer
        site={content.site}
        navigation={navigation}
        socialLinks={content.socialLinks}
      />
    </>
  );
}
