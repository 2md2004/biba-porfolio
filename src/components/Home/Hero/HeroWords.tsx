'use client';

import { useEffect, useState } from 'react';

const specialties = [
  'design graphique',
  'communication digitale',
  'création de contenus',
  'montage vidéo',
  'community management',
];

const TYPING_SPEED = 75;
const DELETING_SPEED = 35;
const HOLD_TIME = 1600;
const BETWEEN_TIME = 350;

type Phase = 'typing' | 'holding' | 'deleting';

const HeroWords = () => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('typing');
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(query.matches);

    const onChange = (event: MediaQueryListEvent) => setReduceMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const word = specialties[index];
    let timeout: number | undefined;

    if (phase === 'typing') {
      timeout = window.setTimeout(() => {
        if (text.length < word.length) {
          setText(word.slice(0, text.length + 1));
        } else {
          setPhase('holding');
        }
      }, TYPING_SPEED);
    } else if (phase === 'holding') {
      timeout = window.setTimeout(() => setPhase('deleting'), HOLD_TIME);
    } else if (phase === 'deleting') {
      if (text.length > 0) {
        timeout = window.setTimeout(() => setText(word.slice(0, text.length - 1)), DELETING_SPEED);
      } else {
        timeout = window.setTimeout(() => {
          setIndex((current) => (current + 1) % specialties.length);
          setPhase('typing');
        }, BETWEEN_TIME);
      }
    }

    return () => window.clearTimeout(timeout);
  }, [text, phase, index, reduceMotion]);

  return (
    <div className="flex min-h-8 flex-wrap items-baseline gap-x-2 pt-1 text-lg font-semibold md:text-xl">
      <span className="text-grey dark:text-white/60">Spécialisée en</span>

      <span className="text-primary" aria-hidden="true">
        {reduceMotion ? specialties[index] : text}
        {!reduceMotion && <span className="typewriter-cursor ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-primary align-baseline" />}
      </span>

      <span className="sr-only">
        {reduceMotion ? specialties.join(', ') : specialties[index]}
      </span>
    </div>
  );
};

export default HeroWords;
