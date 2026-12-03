import type { stats as StatsContent } from '@/content/site';

const Counter = ({ stats }: { stats: typeof StatsContent }) => {
  const visibleStats = stats.filter((item) => Number(item.value) > 0);
  if (visibleStats.length === 0) return null;

  return (
    <section className="bg-white dark:bg-darkmode">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid gap-8 rounded-[1.75rem] border border-border bg-section px-6 py-9 sm:grid-cols-3 sm:gap-4 sm:px-8 md:px-12">
          {visibleStats.map((item, index) => (
            <div
              key={item.label}
              className={`flex flex-col items-center gap-3 text-center ${index > 0 ? 'sm:border-l sm:border-border sm:pl-4' : ''}`}
              data-aos="fade-up"
              data-aos-delay={`${index * 200}`}
              data-aos-duration="1000"
            >
              <span className="text-4xl font-semibold tracking-[-0.06em] text-midnight_text dark:text-white">
                {item.value}
              </span>
              <p className="w-full max-w-[17.8125rem] text-sm leading-relaxed text-grey dark:text-white/50">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Counter;
