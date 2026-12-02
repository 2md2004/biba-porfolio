'use client'
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Icon } from '@iconify/react';
import Logo from './Logo';
import HeaderLink from './Navigation/HeaderLink';
import MobileHeaderLink from './Navigation/MobileHeaderLink';
import { navigation, site } from '@/content/site';

const Header = () => {
  const { theme, setTheme } = useTheme();
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setSticky(window.scrollY >= 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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
      className={`fixed top-0 z-50 h-24 w-full py-1 transition-all duration-300 dark:bg-transparent ${
        sticky
          ? 'bg-white shadow-lg dark:bg-darklight! dark:shadow-dark-md'
          : 'bg-white/0 shadow-none'
      }`}
    >
      <div className="container mx-auto flex max-w-6xl items-center justify-between p-6">
        <Logo />

        <nav className="hidden grow items-center justify-center gap-7 lg:flex">
          {navigation.map((item) => (
            <HeaderLink key={item.href} item={item} />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            aria-label="Changer de thème"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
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
