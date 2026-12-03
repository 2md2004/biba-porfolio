'use client'
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import Logo from './Logo';
import HeaderLink from './Navigation/HeaderLink';
import MobileHeaderLink from './Navigation/MobileHeaderLink';
import type { navigation as NavigationContent, site as SiteContent } from '@/content/site';

const Header = ({
  navigation,
  site,
}: {
  navigation: typeof NavigationContent;
  site: typeof SiteContent;
}) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    let savedTheme: 'light' | 'dark' = 'light';
    try {
      savedTheme = window.localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    } catch {
      savedTheme = 'light';
    }

    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    setTheme(savedTheme);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setSticky(window.scrollY >= 24);
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(
        scrollableHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
          : 0,
      );
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node) &&
        navbarOpen
      ) {
        setNavbarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [navbarOpen]);

  useEffect(() => {
    document.body.style.overflow = navbarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [navbarOpen]);

  return (
    <header
      className={`fixed top-0 z-50 h-24 w-full py-1 transition-all duration-300 ${
        sticky
          ? 'bg-white/95 shadow-[0_8px_30px_-20px_rgba(16,45,71,0.3)] backdrop-blur-xl dark:bg-darklight/95'
          : 'bg-white/80 shadow-none backdrop-blur-md dark:bg-darkmode/80'
      }`}
    >
      <div
        role="progressbar"
        aria-label="Progression de lecture"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress * 100)}
        className="absolute inset-x-0 bottom-0 h-[2px] bg-primary/10"
      >
        <span
          className="site-progress block h-full bg-primary"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
      <div className="container mx-auto flex max-w-6xl items-center justify-between p-6">
        <Logo site={site} />

        <nav aria-label="Navigation principale" className="hidden grow items-center justify-center gap-7 lg:flex">
          {navigation.map((item) => (
            <HeaderLink key={item.href} item={item} />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            aria-label="Changer de thème"
            onClick={() => {
              const nextTheme = theme === 'dark' ? 'light' : 'dark';
              window.localStorage.setItem('theme', nextTheme);
              document.documentElement.classList.toggle('dark', nextTheme === 'dark');
              setTheme(nextTheme);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-midnight_text transition-colors hover:bg-section hover:text-primary dark:text-white dark:hover:bg-darkmode"
          >
            <Icon icon="solar:sun-linear" width="22" height="22" className="hidden dark:block" />
            <Icon icon="solar:moon-linear" width="22" height="22" className="block dark:hidden" />
          </button>

          <Link
            href="#contact"
            className="hidden rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white lg:block"
          >
            Me contacter
          </Link>
          <a
            href={site.cvPath}
            download
            className="hidden items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 lg:flex"
          >
            <Icon icon="solar:download-minimalistic-outline" width="18" height="18" />
            Mon CV
          </a>

          <button
            onClick={() => setNavbarOpen(!navbarOpen)}
            className="block rounded-lg p-2 lg:hidden"
            aria-label={navbarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={navbarOpen}
            aria-controls="menu-mobile"
          >
            <span className="block h-0.5 w-6 bg-midnight_text dark:bg-white" />
            <span className="mt-1.5 block h-0.5 w-6 bg-midnight_text dark:bg-white" />
            <span className="mt-1.5 block h-0.5 w-6 bg-midnight_text dark:bg-white" />
          </button>
        </div>
      </div>

      {navbarOpen && (
        <div className="fixed left-0 top-0 z-40 h-full w-full bg-black/50 lg:hidden" />
      )}

      <div
        ref={mobileMenuRef}
        id="menu-mobile"
        aria-hidden={!navbarOpen}
        inert={!navbarOpen}
        className={`fixed right-0 top-0 z-50 h-full w-full max-w-xs transform bg-white shadow-lg transition-transform duration-300 dark:bg-darkmode lg:hidden ${
          navbarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-bold text-midnight_text dark:text-white">Menu</h2>
          <button onClick={() => setNavbarOpen(false)} aria-label="Fermer le menu">
            <Icon icon="ic:round-close" width="26" height="26" className="text-midnight_text dark:text-white" />
          </button>
        </div>
        <nav className="flex flex-col items-start gap-1 p-4">
          {navigation.map((item) => (
            <MobileHeaderLink key={item.href} item={item} onNavigate={() => setNavbarOpen(false)} />
          ))}
          <div className="mt-4 flex w-full flex-col gap-3">
            <Link
              href="#contact"
              onClick={() => setNavbarOpen(false)}
              className="rounded-lg border border-primary px-4 py-2.5 text-center text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white"
            >
              Me contacter
            </Link>
            <a
              href={site.cvPath}
              download
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              <Icon icon="solar:download-minimalistic-outline" width="18" height="18" />
              Télécharger mon CV
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
