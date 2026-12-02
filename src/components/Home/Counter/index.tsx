import { Icon } from '@iconify/react';
import { stats } from '@/content/site';

const Counter = () => {
  return (
    <section className="bg-white dark:bg-darkmode">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-center gap-9 md:justify-between md:gap-0">
          {stats.map((item, index) => (
            <div
              key={item.label}
              className="flex flex-col items-center gap-[0.875rem]"
              data-aos="fade-up"
              data-aos-delay={`${index * 200}`}
              data-aos-duration="1000"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-section text-primary dark:bg-darklight">
                <Icon icon={item.icon} width="26" height="26" />
              </span>
              <span className="text-5xl font-semibold text-midnight_text dark:text-white">
                {item.value}
              </span>
              <p className="w-full max-w-[17.8125rem] text-center text-base text-grey dark:text-white/50">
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
