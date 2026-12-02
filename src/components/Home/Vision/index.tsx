import { Icon } from '@iconify/react';
import { about, site } from '@/content/site';

const Vision = () => {
  return (
    <section className="border-none bg-white dark:bg-darkmode" id="vision">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center" data-aos="fade-up" data-aos-duration="1000">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/10">
            <Icon icon="solar:quote-up-linear" width="30" height="30" />
          </span>

          <div className="mt-6 flex items-center justify-center gap-3.5">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-border dark:bg-dark_border"
            />
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.26em] text-grey dark:text-white/50">
              Ma vision
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-border dark:bg-dark_border"
            />
          </div>

          <blockquote className="pt-8 text-xl font-medium leading-relaxed text-midnight_text dark:text-white md:text-2xl">
            « {about.quote} »
          </blockquote>

          <div className="mt-10">
            <strong className="text-lg font-bold text-midnight_text dark:text-primary">
              {site.fullName}
            </strong>
            <p className="text-base text-grey dark:text-white/50">
              {site.role} · {site.location}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Vision;
