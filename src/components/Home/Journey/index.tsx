import Image from 'next/image';
import { Icon } from '@iconify/react';
import type { journey as JourneyContent } from '@/content/site';
import { getImgPath } from '@/utils/image';
import SectionHeading from '@/components/Common/SectionHeading';

type JourneyProps = {
  journey: typeof JourneyContent;
  certifications: {
    id: string;
    title: string;
    issuer: string;
    obtainedOn: string;
    verificationUrl: string;
  }[];
};

const Journey = ({ journey, certifications }: JourneyProps) => {
  if (journey.length === 0 && certifications.length === 0) return null;

  return (
    <section id="parcours" className="scroll-mt-24 bg-section dark:bg-darklight">
      <div className="container mx-auto max-w-6xl px-4">
        {journey.length > 0 && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                number="04"
                eyebrow="Parcours"
                title="Formation & parcours"
                animation="fade-right"
              />
              <p
                className="max-w-md text-base font-normal text-grey dark:text-white/50"
                data-aos="fade-left"
                data-aos-delay="250"
                data-aos-duration="1000"
              >
                Une formation professionnelle en cours à Sonatel Academy, complétée
                par un baccalauréat obtenu au Lycée Mixte DeLaFosse.
              </p>
            </div>

            <div className="journey-timeline mt-12 space-y-8 md:space-y-12">
              {journey.map((item, index) => (
                <article
                  key={item.id}
                  className="relative pl-10 md:grid md:grid-cols-[1fr_2rem_1fr] md:gap-8 md:pl-0"
                  data-aos="fade-up"
                  data-aos-delay="0"
                  data-aos-duration="1000"
                >
                  <span className="absolute left-2 top-7 z-10 h-4 w-4 rounded-full border-[4px] border-section bg-primary shadow-[0_0_0_1px_var(--color-primary)] md:left-1/2 md:-translate-x-1/2" />
                  <div
                    className={`group overflow-hidden rounded-[1.5rem] border border-border bg-white shadow-service dark:border-dark_border dark:bg-darkmode ${
                      index % 2 === 0 ? 'md:col-start-1' : 'md:col-start-3'
                    }`}
                  >
                    <div className="relative aspect-[5/3] overflow-hidden bg-section dark:bg-darklight">
                      <Image
                        src={getImgPath(item.image)}
                        alt={`${item.title} — ${item.organisation}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-[center_28%] transition-transform duration-500 group-hover:scale-105"
                      />
                      {item.current && (
                        <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-primary backdrop-blur">
                          <span className="h-2 w-2 rounded-full bg-success" />
                          En cours
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <span className="inline-flex w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                        {item.period}
                      </span>
                      <h3 className="mt-4 text-2xl font-bold leading-snug text-midnight_text dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-secondary dark:text-white/60">
                        {item.organisation}
                        <span className="h-1 w-1 rounded-full bg-border dark:bg-dark_border" />
                        <span className="inline-flex items-center gap-1 font-normal text-grey dark:text-white/45">
                          <Icon icon="solar:map-point-linear" width="15" height="15" />
                          {item.location}
                        </span>
                      </p>
                      <p className="mt-4 flex-1 text-base leading-relaxed text-grey dark:text-white/50">
                        {item.description}
                      </p>

                      {item.tags.length > 0 && (
                        <ul className="mt-5 flex flex-wrap gap-2">
                          {item.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-secondary dark:border-dark_border dark:text-white/50"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {certifications.length > 0 && (
          <div
            className={
              journey.length > 0
                ? 'mt-12 border-t border-border pt-10 dark:border-dark_border'
                : ''
            }
          >
            {journey.length > 0 ? (
              <h3 className="text-xl font-bold text-midnight_text dark:text-white">
                Certifications
              </h3>
            ) : (
              <SectionHeading
                number="04"
                eyebrow="Parcours"
                title="Certifications"
                animation="fade-right"
                className="mb-8"
              />
            )}
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((certification) => (
                <li
                  key={certification.id}
                  className="rounded-2xl border border-border bg-white p-5 shadow-service dark:border-dark_border dark:bg-darkmode"
                >
                  <p className="text-sm font-bold text-midnight_text dark:text-white">
                    {certification.title}
                  </p>
                  <p className="mt-1 text-xs text-grey dark:text-white/50">
                    {certification.issuer} · {certification.obtainedOn}
                  </p>
                  {certification.verificationUrl && (
                    <a
                      href={certification.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-blue-700"
                    >
                      Vérifier le certificat
                      <Icon icon="solar:arrow-right-up-linear" width={14} height={14} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

export default Journey;
