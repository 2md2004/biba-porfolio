import { Icon } from '@iconify/react';
import Image from 'next/image';
import type {
  about as aboutContent,
  site as siteContent,
  skillCategories as skillContent,
} from '@/content/site';
import SectionHeading from '@/components/Common/SectionHeading';

type AboutProps = {
  about: typeof aboutContent;
  site: typeof siteContent;
  skillCategories: typeof skillContent;
};

const AboutVisual = ({ site, skillCategories }: Pick<AboutProps, 'site' | 'skillCategories'>) => {
  const items = skillCategories.slice(0, 3).map((skill) => ({
    icon: skill.iconify,
    label: skill.title,
    value: skill.summary,
  }));

  return (
    <div className="relative mx-auto w-full max-w-[29rem]">
      <div className="absolute -left-6 top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-section p-6 shadow-[0_30px_70px_-45px_rgba(16,45,71,0.3)] dark:border-dark_border dark:bg-darklight sm:p-8">
        <div className="dot-grid absolute inset-0 opacity-40" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
              Profil créatif
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
              <Icon icon="solar:magic-stick-3-linear" width="20" height="20" />
            </span>
          </div>

          <div className="mt-8 flex items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl shadow-[0_18px_45px_-18px_rgba(47,115,242,0.55)]">
              <Image
                src={site.portraitPath}
                alt={`Portrait de ${site.fullName}`}
                fill
                sizes="96px"
                className="object-cover object-top"
              />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary">{site.fullName}</p>
              <p className="mt-1 text-2xl font-bold leading-tight text-midnight_text dark:text-white">
                {site.role}
              </p>
              <p className="mt-1 text-sm text-grey dark:text-white/50">
                {site.location}
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="mt-8 space-y-3">
              {items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-border/80 bg-white p-3.5 dark:border-dark_border dark:bg-darkmode"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon icon={item.icon} width="20" height="20" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-midnight_text dark:text-white">
                      {item.label}
                    </p>
                    <p className="truncate text-xs text-grey dark:text-white/50">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const About = ({ about, site, skillCategories }: AboutProps) => {
  return (
    <section
      id="a-propos"
      className="scroll-mt-25 bg-white dark:bg-darkmode"
    >
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-6" data-aos="fade-right" data-aos-duration="1000">
            <AboutVisual site={site} skillCategories={skillCategories} />
          </div>

          <div
            className="md:col-span-6"
            data-aos="fade-left"
            data-aos-delay="200"
            data-aos-duration="1000"
          >
            <SectionHeading
              number="01"
              eyebrow={about.eyebrow}
              title={about.title}
              animation="fade-right"
              className="mb-6"
            />

            <div className="space-y-4">
              {about.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-base font-medium leading-relaxed text-grey dark:text-white/70"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-2">
              {about.values.map((value) => (
                <span
                  key={value}
                  className="rounded-full border border-border bg-section px-3.5 py-1.5 text-xs font-semibold text-secondary dark:border-dark_border dark:bg-darklight dark:text-white/60"
                >
                  {value}
                </span>
              ))}
            </div>

            <div className="mt-8 rounded-xl border-l-4 border-primary bg-section p-5 dark:bg-darklight">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Mon objectif
              </p>
              <p className="mt-2 text-base font-medium text-midnight_text dark:text-white/80">
                {about.objective}
              </p>
            </div>

            {skillCategories.length > 0 && (
              <a
                href="#competences"
                className="mt-7 inline-flex items-center gap-2 text-lg font-medium text-primary transition-colors hover:text-blue-700"
              >
                Découvrir mes compétences
                <Icon icon="ei:chevron-right" width="26" height="26" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
