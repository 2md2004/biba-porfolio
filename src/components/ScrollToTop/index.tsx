'use client'
import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const toggleVisibility = () => setIsVisible(window.pageYOffset > 400);
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <div className="fixed bottom-8 right-8 z-999">
      {isVisible && (
        <button
          onClick={scrollToTop}
          aria-label="Revenir en haut de la page"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-md transition duration-300 ease-in-out hover:-translate-y-1 hover:bg-blue-700"
        >
          <Icon icon="solar:alt-arrow-up-linear" width="22" height="22" />
        </button>
      )}
    </div>
  );
}
