import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { getSupabasePublicEnvironment } from '@/lib/supabase/env';
import type { Database } from '@/lib/supabase/database.types';
import {
  portfolioDocument,
  type PortfolioDocument,
} from '@/content/portfolio-document';

export const staticPortfolioContent = portfolioDocument;

export type PortfolioContent = PortfolioDocument;

export function getVisiblePortfolioNavigation(
  content: Pick<PortfolioContent, 'navigation' | 'skillCategories' | 'projects' | 'journey'>,
  certificationCount: number,
) {
  return content.navigation.filter((item) => {
    if (item.href === '#competences') return content.skillCategories.length > 0;
    if (item.href === '#projets') return content.projects.length > 0;
    if (item.href === '#parcours') {
      return content.journey.length > 0 || certificationCount > 0;
    }
    return true;
  });
}

type EmploymentStatus = 'none' | 'poste' | 'stage' | 'disponible' | 'freelance';

export type PortfolioRuntimeSettings = {
  maintenance: boolean;
  message: string;
  profile: {
    status: EmploymentStatus;
    statusDetail: string;
  };
  certifications: {
    id: string;
    title: string;
    issuer: string;
    obtainedOn: string;
    verificationUrl: string;
  }[];
};

const defaultRuntimeSettings: PortfolioRuntimeSettings = {
  maintenance: false,
  message: '',
  profile: { status: 'none', statusDetail: '' },
  certifications: [],
};

function createPublicClient() {
  const environment = getSupabasePublicEnvironment();
  if (!environment) return null;

  return createClient<Database>(environment.url, environment.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

const getPublicProfile = cache(async () => {
  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase.from('profil').select('*').limit(1).maybeSingle();
  if (error) {
    throw new Error(`Impossible de charger le profil Supabase : ${error.message}`);
  }
  if (!data) {
    throw new Error('Aucun profil n’a été trouvé dans la table profil.');
  }

  return data;
});

function getEmploymentStatus(value: string): EmploymentStatus {
  if (
    value === 'none' ||
    value === 'poste' ||
    value === 'stage' ||
    value === 'disponible' ||
    value === 'freelance'
  ) {
    return value;
  }

  throw new Error(`Le statut de profil « ${value} » n’est pas reconnu.`);
}

export const getPortfolioRuntimeSettings = cache(
  async (): Promise<PortfolioRuntimeSettings> => {
    const supabase = createPublicClient();
    if (!supabase) return defaultRuntimeSettings;

    const [profile, certificationsResult] = await Promise.all([
      getPublicProfile(),
      supabase
        .from('certifications')
        .select('id,title,issuer,obtained_on,verification_url')
        .eq('visible', true)
        .order('obtained_on', { ascending: false }),
    ]);

    if (certificationsResult.error) {
      throw new Error(
        `Impossible de charger les certifications : ${certificationsResult.error.message}`,
      );
    }
    if (!profile) {
      throw new Error('Aucun profil n’a été trouvé dans la table profil.');
    }

    return {
      maintenance: profile.maintenance,
      message: profile.maintenance_message ?? '',
      profile: {
        status: getEmploymentStatus(profile.status),
        statusDetail: profile.status_detail,
      },
      certifications: certificationsResult.data.map((certification) => ({
        id: certification.id,
        title: certification.title,
        issuer: certification.issuer ?? '',
        obtainedOn: certification.obtained_on ?? '',
        verificationUrl: certification.verification_url ?? '',
      })),
    };
  },
);

export const getPortfolioContent = cache(async (): Promise<PortfolioContent> => {
  const supabase = createPublicClient();
  if (!supabase) return staticPortfolioContent;

  const [profile, competencesResult, projectsResult, journeyResult, socialsResult] =
    await Promise.all([
      getPublicProfile(),
      supabase
        .from('competences')
        .select('*')
        .eq('published', true)
        .order('position', { ascending: true }),
      supabase
        .from('projets')
        .select('*')
        .eq('published', true)
        .order('position', { ascending: true }),
      supabase
        .from('parcours')
        .select('*')
        .eq('published', true)
        .order('position', { ascending: true }),
      supabase
        .from('liens_sociaux')
        .select('*')
        .eq('published', true)
        .order('position', { ascending: true }),
    ]);

  if (competencesResult.error) {
    throw new Error(`Impossible de charger les compétences : ${competencesResult.error.message}`);
  }
  if (projectsResult.error) {
    throw new Error(`Impossible de charger les projets : ${projectsResult.error.message}`);
  }
  if (journeyResult.error) {
    throw new Error(`Impossible de charger le parcours : ${journeyResult.error.message}`);
  }
  if (socialsResult.error) {
    throw new Error(`Impossible de charger les réseaux sociaux : ${socialsResult.error.message}`);
  }
  if (!profile) {
    throw new Error('Aucun profil n’a été trouvé dans la table profil.');
  }

  const skillCategories = competencesResult.data.map((competence, index) => {
    const fallback = portfolioDocument.skillCategories.find(
      (item) => item.id === competence.slug,
    );

    return {
      id: competence.slug,
      number: String(index + 1).padStart(2, '0'),
      title: competence.title,
      icon: fallback?.icon ?? 'design',
      iconify: competence.icon ?? fallback?.iconify ?? 'solar:layers-outline',
      summary: competence.summary ?? '',
      tools: competence.tools ?? [],
    };
  });

  const projects = projectsResult.data.map((project, index) => {
    const fallback = portfolioDocument.projects.find((item) => item.slug === project.slug);

    return {
      slug: project.slug,
      number: String(index + 1).padStart(2, '0'),
      title: project.title,
      subtitle: project.subtitle ?? '',
      category: project.category ?? '',
      shortDescription: project.short_description ?? '',
      missions: project.missions ?? [],
      skills: project.skills ?? [],
      cover: project.cover_url ?? fallback?.cover ?? '',
      coverFit: project.cover_fit === 'contain' ? 'contain' as const : 'cover' as const,
      featured: project.featured,
    };
  });

  const journey = journeyResult.data.map((item) => {
    const fallback = portfolioDocument.journey.find((entry) => entry.id === item.id);

    return {
      id: item.id,
      period: item.period,
      title: item.title,
      organisation: item.organisation ?? '',
      location: item.location ?? '',
      description: item.description ?? '',
      tags: item.tags ?? [],
      image: item.image_url ?? fallback?.image ?? '',
      current: item.is_current,
    };
  });

  const site: PortfolioDocument['site'] = {
    ...portfolioDocument.site,
    brand: profile.brand,
    fullName: profile.full_name,
    role: profile.role,
    location: profile.location ?? '',
    email: profile.email ?? '',
    phoneDisplay: profile.phone_display ?? '',
    phoneHref: profile.phone_href ?? '',
    whatsappHref: profile.whatsapp_href ?? '',
    cvPath: profile.cv_url ?? portfolioDocument.site.cvPath,
    tagline: profile.tagline ?? '',
    intro: profile.intro ?? '',
    availability: profile.availability ?? '',
    portraitPath: profile.hero_photo_url ?? portfolioDocument.site.portraitPath,
    seo: {
      title: profile.seo_title ?? portfolioDocument.site.seo.title,
      description: profile.seo_description ?? portfolioDocument.site.seo.description,
      image: profile.seo_image_url ?? portfolioDocument.site.seo.image,
    },
  };

  return {
    ...portfolioDocument,
    site,
    socialLinks: socialsResult.data.map((link) => ({
      label: link.label,
      href: link.href,
      icon: link.icon ?? 'solar:link-minimalistic-2-linear',
    })),
    hero: {
      ...portfolioDocument.hero,
      eyebrow: profile.hero_eyebrow ?? portfolioDocument.hero.eyebrow,
      title: profile.hero_title ?? profile.tagline ?? portfolioDocument.hero.title,
      description: profile.hero_description ?? profile.intro ?? portfolioDocument.hero.description,
      badges: profile.hero_badges ?? [],
    },
    stats: portfolioDocument.stats.map((stat, index) =>
      index === 0
        ? { ...stat, value: String(projects.length).padStart(2, '0') }
        : index === 1
          ? { ...stat, value: String(skillCategories.length).padStart(2, '0') }
          : stat,
    ),
    about: {
      ...portfolioDocument.about,
      title: profile.about_title ?? portfolioDocument.about.title,
      paragraphs:
        profile.about_paragraphs?.length
          ? profile.about_paragraphs
          : portfolioDocument.about.paragraphs,
      quote: profile.about_quote ?? portfolioDocument.about.quote,
      values:
        profile.about_values?.length
          ? profile.about_values
          : portfolioDocument.about.values,
      objective: profile.about_objective ?? portfolioDocument.about.objective,
    },
    skillCategories,
    projects,
    journey,
    contact: {
      ...portfolioDocument.contact,
      title: profile.contact_title ?? portfolioDocument.contact.title,
      intro: profile.contact_intro ?? portfolioDocument.contact.intro,
    },
  };
});
