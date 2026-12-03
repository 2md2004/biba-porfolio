'use client'
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import type { Project } from '@/content/site';
import { getImgPath } from '@/utils/image';
import SectionHeading from '@/components/Common/SectionHeading';

const settings = {
  autoplay: true,
  autoplaySpeed: 4500,
  dots: true,
  arrows: false,
  infinite: true,
  speed: 600,
  slidesToShow: 3,
  slidesToScroll: 1,
  pauseOnHover: true,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 2 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

const Projects = ({ projects }: { projects: Project[] }) => {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeCategory, setActiveCategory] = useState('Tous');
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const projectCategories = [
    'Tous',
    ...new Set(projects.map((project) => project.category.split(' / ')[0])),
  ];
  const filteredProjects =
    activeCategory === 'Tous'
      ? projects
      : projects.filter(
          (project) => project.category.split(' / ')[0] === activeCategory,
        );

  const openProject = (project: Project, event: React.MouseEvent<HTMLElement>) => {
    triggerRef.current = event.currentTarget;
    setActiveProject(project);
  };

  const closeModal = useCallback(() => setActiveProject(null), []);

  useEffect(() => {
    if (!activeProject) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();

      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject, closeModal]);

  useEffect(() => {
    if (!activeProject && triggerRef.current) {
      triggerRef.current.focus();
      triggerRef.current = null;
    }
  }, [activeProject]);

  return (
    <>
      <section id="projets" className="scroll-mt-24 bg-white dark:bg-darkmode">
        <div className="container mx-auto max-w-6xl px-4">
          <SectionHeading
            number="03"
            eyebrow="Portfolio"
            title="Des idées devenues projets"
            description="Une sélection de projets académiques et pratiques : identité visuelle, supports de communication, stratégie digitale et audiovisuel."
            align="center"
            className="mb-8"
          />
          <div className="mb-9 flex flex-wrap justify-center gap-2" role="group" aria-label="Filtrer les projets">
            {projectCategories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => setActiveCategory(category)}
                className={`project-filter rounded-full border px-4 py-2 text-sm font-semibold ${
                  activeCategory === category
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-white text-secondary hover:border-primary hover:text-primary dark:border-dark_border dark:bg-darklight dark:text-white/70'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="m-auto max-w-[1600px] px-0 lg:px-9">
          <div className="project-slider">
            <Slider key={activeCategory} {...settings}>
              {filteredProjects.map((project) => (
                <div key={project.slug} className="px-3 pb-8">
                  <button
                    type="button"
                    onClick={(event) => openProject(project, event)}
                    className="group block h-full w-full text-left"
                    aria-label={`Voir le projet ${project.title}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-border bg-section dark:border-dark_border dark:bg-darklight">
                      <Image
                        src={getImgPath(project.cover)}
                        alt={`Couverture du projet ${project.title}`}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={`transition-transform duration-500 group-hover:scale-105 group-hover:cursor-pointer ${
                          project.coverFit === 'contain' ? 'object-contain' : 'object-cover'
                        }`}
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold tracking-[0.12em] text-primary shadow-sm backdrop-blur">
                        {project.number}
                      </span>
                      <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-midnight_text opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100">
                        <Icon icon="solar:arrow-right-up-linear" width="18" height="18" />
                      </span>
                    </div>
                    <h4 className="pb-1 pt-6 text-2xl font-semibold tracking-[-0.03em] text-midnight_text transition-colors group-hover:text-primary dark:text-white">
                      {project.title}
                    </h4>
                    <p className="text-sm font-medium text-secondary transition-colors dark:text-white/50">
                      {project.category}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Voir le projet
                      <Icon icon="solar:arrow-right-up-linear" width="16" height="16" />
                    </span>
                  </button>
                </div>
              ))}
            </Slider>
          </div>
        </div>
      </section>

      {activeProject && (
        <div
          className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <button
            type="button"
            aria-label="Fermer la fenêtre du projet"
            onClick={closeModal}
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
          />

          <div
            ref={panelRef}
            className="animate-modal-in relative z-10 max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl bg-white shadow-deatail_shadow dark:bg-darkmode sm:rounded-2xl"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={closeModal}
              aria-label="Fermer"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-midnight_text shadow-md transition-colors hover:bg-primary hover:text-white dark:bg-darklight dark:text-white"
            >
              <Icon icon="ic:round-close" width="22" height="22" />
            </button>

            <div className="relative aspect-[16/9] w-full bg-section dark:bg-darklight">
              <Image
                src={getImgPath(activeProject.cover)}
                alt={`Couverture du projet ${activeProject.title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain p-4 sm:p-0"
              />
            </div>

            <div className="p-6 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                {activeProject.number} — {activeProject.category}
              </p>
              <h3
                id="project-modal-title"
                className="mt-3 text-3xl font-bold leading-tight text-midnight_text dark:text-white sm:text-4xl"
              >
                {activeProject.title}
              </h3>
              <p className="mt-2 text-base font-medium text-secondary dark:text-white/60">
                {activeProject.subtitle}
              </p>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-grey dark:text-white/60">
                {activeProject.shortDescription}
              </p>

              <div className="mt-8 grid gap-8 border-t border-border pt-8 dark:border-dark_border sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-grey dark:text-white/50">
                    Missions réalisées
                  </h4>
                  <ul className="mt-4 space-y-2.5">
                    {activeProject.missions.map((mission) => (
                      <li
                        key={mission}
                        className="flex items-start gap-2.5 text-sm leading-snug text-secondary dark:text-white/60"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {mission}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-grey dark:text-white/50">
                    Compétences mobilisées
                  </h4>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {activeProject.skills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-border bg-section px-3 py-1.5 text-xs font-semibold text-secondary dark:border-dark_border dark:bg-darklight dark:text-white/60"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 rounded-xl border border-border bg-section p-5 dark:border-dark_border dark:bg-darklight">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-grey dark:text-white/50">
                      Envie d’en savoir plus ?
                    </p>
                    <a
                      href="#contact"
                      onClick={closeModal}
                      className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-blue-700"
                    >
                      Me contacter
                      <Icon icon="solar:arrow-right-up-linear" width="16" height="16" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Projects;
