import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import Aoscompo from "@/utils/aos";
import {
  getPortfolioContent,
  getPortfolioRuntimeSettings,
  getVisiblePortfolioNavigation,
} from "@/lib/portfolio/content";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getPortfolioContent();
  const runtime = await getPortfolioRuntimeSettings();
  const navigation = getVisiblePortfolioNavigation(
    content,
    runtime.certifications.length,
  );

  if (runtime.maintenance) {
    return (
      <div className="site-theme flex min-h-screen items-center justify-center bg-white px-5 py-16 text-center dark:bg-darkmode">
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-primary">
            {content.site.brand}
          </p>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-midnight_text dark:text-white sm:text-4xl">
            Le portfolio sera bientôt de retour.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-grey dark:text-white/60">
            {runtime.message || 'Le portfolio est en cours de mise à jour. Revenez très bientôt.'}
          </p>
          <a
            href={`mailto:${content.site.email}`}
            className="mt-7 inline-flex items-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Me contacter
          </a>
        </div>
      </div>
    );
  }

  return (
    <Aoscompo>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <div className="site-theme min-h-screen">
        <Header site={content.site} navigation={navigation} />
        <main id="contenu">{children}</main>
        <Footer
          site={content.site}
          navigation={navigation}
          socialLinks={content.socialLinks}
        />
        <ScrollToTop />
      </div>
    </Aoscompo>
  );
}
