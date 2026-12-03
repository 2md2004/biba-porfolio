import { Icon } from '@iconify/react';
import type { about as aboutContent, site as siteContent } from '@/content/site';

const Vision = ({ about, site }: { about: typeof aboutContent; site: typeof siteContent }) => {
  return (
    <section className="border-none bg-white dark:bg-darkmode" id="vision">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-darkmode px-7 py-14 text-center text-white sm:px-14 sm:py-20" data-aos="fade-up" data-aos-duration="1000">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/10" />
          <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-Sky-blue-mist ring-1 ring-white/15">
            <Icon icon="solar:eye-linear" width="26" height="26" />
          </span>

          <div className="relative mt-6 flex items-center justify-center gap-3.5">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-white/20"
            />
            <span className="text-[0.7rem] font-bold uppercase tracking-[0.26em] text-white/55">
              Ma vision
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-white/20"
            />
          </div>

          <blockquote className="relative mx-auto max-w-3xl pt-8 text-balance text-2xl font-medium leading-snug tracking-[-0.035em] text-white md:text-4xl">
            « {about.quote} »
          </blockquote>

          <div className="relative mt-10">
            <strong className="text-base font-bold text-white">
              {site.fullName}
            </strong>
            <p className="text-sm text-white/55">
              {site.role} · {site.location}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Vision;
