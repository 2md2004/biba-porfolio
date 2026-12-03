import Link from 'next/link';
import { Icon } from '@iconify/react';
import type { skillCategories as SkillsContent } from '@/content/site';
import SectionHeading from '@/components/Common/SectionHeading';

const Services = ({
  skillCategories,
  hasProjects,
}: {
  skillCategories: typeof SkillsContent;
  hasProjects: boolean;
}) => {
  return (
    <section className="bg-section dark:bg-darklight" id="competences">
      <div className="container mx-auto max-w-6xl px-4">
        <SectionHeading
          number="02"
          eyebrow="Compétences"
          title="Des compétences complémentaires pour donner vie à vos projets"
          description="De l’idée à la diffusion : design graphique, communication digitale, création de contenus, audiovisuel et gestion de projets."
          align="center"
          className="mb-12 md:mb-16"
        />

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((item, index) => (
            <div
              key={item.id}
              data-aos="fade-up"
              data-aos-delay={`${(index % 3) * 150}`}
              data-aos-duration="1000"
              data-aos-offset="200"
              className="skill-card group flex h-full flex-col rounded-[1.65rem] border border-border/80 bg-white p-7 shadow-service dark:bg-darkmode sm:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-Sky-blue-mist/60 text-primary transition-transform duration-300 group-hover:rotate-[-5deg] dark:bg-primary/15">
                  <Icon icon={item.iconify} width="28" height="28" />
                </span>
                <span className="text-sm font-bold tracking-[0.18em] text-border dark:text-white/20">
                  {item.number}
                </span>
              </div>

              <h3 className="mt-6 text-2xl font-bold leading-snug text-midnight_text dark:text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-base font-normal leading-relaxed text-grey dark:text-white/50">
                {item.summary}
              </p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {item.tools.slice(0, 4).map((tool) => (
                  <li
                    key={tool}
                    className="flex items-start gap-2 text-sm text-secondary dark:text-white/60"
                  >
                    <Icon
                      icon="solar:check-circle-bold"
                      width="17"
                      height="17"
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    {tool}
                  </li>
                ))}
              </ul>

              {item.tools.length > 4 && (
                <p className="mt-3 text-xs font-medium text-grey dark:text-white/40">
                  + {item.tools.length - 4} autres outils et méthodes
                </p>
              )}

              {hasProjects && (
                <Link
                  href="#projets"
                  className="group mt-7 flex items-center gap-1 text-base font-medium text-primary transition-colors hover:text-blue-700"
                >
                  Voir mes projets
                  <Icon
                    icon="ei:chevron-right"
                    width="26"
                    height="26"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
