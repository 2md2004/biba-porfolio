import { Icon } from '@iconify/react';
import Image from 'next/image';
import type { hero as heroContent, site as siteContent, socialLinks as socialContent } from '@/content/site';
import HeroWords from './HeroWords';

type HeroProps = {
  hero: typeof heroContent;
  site: typeof siteContent;
  socialLinks: typeof socialContent;
  hasProjects: boolean;
  profile: {
    status: 'none' | 'poste' | 'stage' | 'disponible' | 'freelance';
    statusDetail: string;
  };
};

const HeroVisual = ({ site, hero }: Pick<HeroProps, 'site' | 'hero'>) => {
  return (
    <div className="relative mx-auto w-full max-w-[26rem]">
      <div className="absolute -left-8 top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -right-6 bottom-10 h-48 w-48 rounded-full bg-Sky-blue-mist/50 blur-3xl" />

      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-section shadow-deatail_shadow">
        <div className="relative aspect-[4/5]">
          <Image
            src={site.portraitPath}
            alt={`Portrait de ${site.fullName}`}
            fill
            loading="eager"
            sizes="(max-width: 768px) 90vw, 416px"
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight_text/85 via-midnight_text/15 to-transparent" />

          <span
            aria-hidden="true"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/85 text-primary shadow-md backdrop-blur"
          >
            <Icon icon="solar:pallete-2-linear" width="20" height="20" />
          </span>

          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.24em] text-white/70">
              {site.role}
            </p>
            <h2 className="mt-2 text-2xl font-bold leading-tight">
              {site.fullName}
            </h2>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-white/80">
              <Icon icon="solar:map-point-linear" width="16" height="16" />
              {site.location}
            </p>
          </div>
        </div>
      </div>

      {hero.badges[0] && (
        <div className="absolute -left-6 top-24 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-service sm:flex">
          <Icon
            icon="solar:pallete-2-linear"
            width="16"
            height="16"
            className="text-primary"
          />
          <span className="text-xs font-semibold text-midnight_text">
            {hero.badges[0]}
          </span>
        </div>
      )}
      {hero.badges[1] && (
        <div className="absolute -right-4 bottom-28 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-service sm:flex">
          <Icon
            icon="solar:users-group-rounded-linear"
            width="16"
            height="16"
            className="text-primary"
          />
          <span className="text-xs font-semibold text-midnight_text">
            {hero.badges[1]}
          </span>
        </div>
      )}
    </div>
  );
};

const Hero = ({ hero, site, socialLinks, profile, hasProjects }: HeroProps) => {
  return (
    <section
      id="accueil"
      className="relative scroll-mt-24 bg-cover bg-white pt-28 text-white dark:bg-darklight md:pt-44"
    >
      <div className="container relative z-10 mx-auto grid max-w-6xl grid-cols-12 gap-4 px-4">
        <div
          className="col-span-12 flex flex-col items-start justify-center space-y-4 p-4 px-0 md:col-span-6 md:px-4"
          data-aos="fade-right"
          data-aos-delay="200"
          data-aos-duration="1000"
        >
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-success" />
            <span className="text-sm font-medium text-midnight_text dark:text-white/50">
              {hero.eyebrow}
            </span>
          </div>
          {profile.status !== 'none' && (
            <p className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              {profile.status === 'poste'
                ? 'En poste'
                : profile.status === 'stage'
                  ? 'En stage'
                  : profile.status === 'freelance'
                    ? 'Disponible en freelance'
                    : 'Disponible'}
              {profile.statusDetail ? ` · ${profile.statusDetail}` : ''}
            </p>
          )}

          <h1 className="text-4xl font-bold leading-[1.15] text-midnight_text dark:text-white md:text-5xl">
            {hero.title}
          </h1>

          <HeroWords specialties={hero.badges} />

          <p className="text-lg font-semibold text-grey dark:text-white/70 md:text-xl">
            {hero.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            {hasProjects && (
              <a
                href={hero.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-white transition duration-300 hover:bg-blue-700"
              >
                {hero.primaryCta.label}
                <Icon icon="solar:arrow-right-up-linear" width="18" height="18" />
              </a>
            )}
            <a
              href={hero.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 font-medium text-midnight_text transition duration-300 hover:border-primary hover:text-primary dark:border-dark_border dark:text-white"
            >
              {hero.secondaryCta.label}
              <Icon icon="solar:arrow-right-up-linear" width="18" height="18" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-8">
            {socialLinks.length > 0 && (
              <>
                <span className="text-sm font-semibold text-grey dark:text-white/50">
                  Restons connectés
                </span>
                <div className="flex items-center gap-2.5">
                  {socialLinks.map((link) => {
                    const isExternal = link.href.startsWith('http');
                    return (
                      <a
                        key={link.label}
                        href={link.href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        aria-label={link.label}
                        title={link.label}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-grey transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white dark:border-dark_border dark:bg-darklight dark:text-white/60 dark:hover:border-primary dark:hover:bg-primary dark:hover:text-white"
                      >
                        <Icon icon={link.icon} width="20" height="20" />
                      </a>
                    );
                  })}
                </div>
              </>
            )}
            <a
              href={site.cvPath}
              download
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-blue-700"
            >
              <Icon
                icon="solar:download-minimalistic-outline"
                width="17"
                height="17"
              />
              Mon CV
            </a>
          </div>
        </div>

        <div
          className="col-span-12 mt-10 md:col-span-6 md:mt-0"
          data-aos="fade-left"
          data-aos-delay="200"
          data-aos-duration="1000"
        >
          <HeroVisual site={site} hero={hero} />
        </div>
      </div>
    </section>
  );
};

export default Hero;
