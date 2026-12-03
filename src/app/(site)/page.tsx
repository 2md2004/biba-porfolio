import type { Metadata } from 'next';
import Hero from '@/components/Home/Hero';
import Counter from '@/components/Home/Counter';
import About from '@/components/Home/About';
import Services from '@/components/Home/Services';
import Projects from '@/components/Home/Projects';
import Journey from '@/components/Home/Journey';
import Vision from '@/components/Home/Vision';
import Contact from '@/components/Home/Contact';
import { getPortfolioContent, getPortfolioRuntimeSettings } from '@/lib/portfolio/content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getPortfolioContent();
  return {
    title: site.seo.title,
    description: site.seo.description,
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      title: site.seo.title,
      description: site.seo.description,
      siteName: site.brand,
      images: site.seo.image ? [site.seo.image] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: site.seo.title,
      description: site.seo.description,
      images: site.seo.image ? [site.seo.image] : undefined,
    },
  };
}

export default async function Home() {
  const [content, runtime] = await Promise.all([
    getPortfolioContent(),
    getPortfolioRuntimeSettings(),
  ]);

  return (
    <>
      <Hero
        hero={content.hero}
        site={content.site}
        socialLinks={content.socialLinks}
        profile={runtime.profile}
        hasProjects={content.projects.length > 0}
      />
      <Counter stats={content.stats} />
      <About
        about={content.about}
        site={content.site}
        skillCategories={content.skillCategories}
      />
      {content.skillCategories.length > 0 && (
        <Services
          skillCategories={content.skillCategories}
          hasProjects={content.projects.length > 0}
        />
      )}
      {content.projects.length > 0 && <Projects projects={content.projects} />}
      {(content.journey.length > 0 || runtime.certifications.length > 0) && (
        <Journey journey={content.journey} certifications={runtime.certifications} />
      )}
      <Vision about={content.about} site={content.site} />
      <Contact
        contact={content.contact}
        site={content.site}
        socialLinks={content.socialLinks}
        skillCategories={content.skillCategories}
      />
    </>
  );
}
