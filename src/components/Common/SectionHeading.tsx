import type { ReactNode } from 'react';

type SectionHeadingProps = {
  number?: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  animation?: 'fade-up' | 'fade-right' | 'fade-left';
  className?: string;
  titleClassName?: string;
};

const SectionHeading = ({
  number,
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  animation = 'fade-up',
  className = '',
  titleClassName = '',
}: SectionHeadingProps) => {
  const centered = align === 'center';
  const dark = tone === 'dark';

  const words = title.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words[words.length - 1] : null;
  const firstWords = lastWord ? words.slice(0, -1).join(' ') : title;

  return (
    <div
      className={`${centered ? 'mx-auto max-w-3xl text-center' : ''} ${className}`}
      data-aos={animation}
      data-aos-duration="1000"
    >
      <div className={`flex items-center gap-3.5 ${centered ? 'justify-center' : ''}`}>
        {centered && (
          <span
            aria-hidden="true"
            className={`h-px w-8 ${dark ? 'bg-white/15' : 'bg-border dark:bg-dark_border'}`}
          />
        )}

        <span className="flex items-baseline gap-2.5">
          {number && (
            <span className="text-xs font-extrabold tracking-[0.18em] text-primary">
              {number}
            </span>
          )}
          <span
            className={`text-[0.7rem] font-bold uppercase tracking-[0.26em] ${
              dark ? 'text-white/50' : 'text-grey dark:text-white/50'
            }`}
          >
            {eyebrow}
          </span>
        </span>

        {centered ? (
          <span
            aria-hidden="true"
            className={`h-px w-8 ${dark ? 'bg-white/15' : 'bg-border dark:bg-dark_border'}`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`h-px flex-1 bg-gradient-to-r ${
              dark ? 'from-white/15' : 'from-border dark:from-dark_border'
            } to-transparent`}
          />
        )}
      </div>

      <h2
        className={`mt-6 text-balance text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.045em] ${
          dark ? 'text-white' : 'text-midnight_text dark:text-white'
        } ${titleClassName}`}
      >
        {firstWords}
        {lastWord && (
          <>
            {' '}
            <span className="text-primary">{lastWord}</span>
          </>
        )}
      </h2>

      <span
        aria-hidden="true"
        className={`relative mt-6 block h-px w-full ${
          dark ? 'bg-white/10' : 'bg-border dark:bg-dark_border'
        }`}
      >
        <span
          className={`absolute top-0 h-px w-20 bg-gradient-to-r from-primary to-[#46c4ff] ${
            centered ? 'left-1/2 -translate-x-1/2' : 'left-0'
          }`}
        />
      </span>

      {description && (
        <p
          className={`mt-6 max-w-2xl text-base leading-relaxed ${
            centered ? 'mx-auto' : ''
          } ${dark ? 'text-white/60' : 'text-grey dark:text-white/50'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
