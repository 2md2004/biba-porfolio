import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { getImgPath } from '@/utils/image';
import { navigation, site, socialLinks } from '@/content/site';

const Footer = () => {
  return (
    <footer className="relative z-1 border-t border-dark_border bg-darkmode px-6">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="flex shrink-0 items-center border-b border-solid border-dark_border py-10 sm:col-span-6 sm:min-h-25 sm:border-b-0 sm:border-r md:col-span-4">
            <div className="w-full text-center sm:w-auto sm:content-normal sm:text-start">
              <Link href="/" className="flex justify-center md:block">
                <Image
                  src={getImgPath('/images/logo/biba-logo-white.png')}
                  alt="BIBA"
                  width={150}
                  height={48}
                  className="h-10 w-auto"
                  unoptimized
                />
              </Link>
              <h2 className="py-8 text-[34px] font-bold leading-tight text-white">
                Prêt à collaborer ?
              </h2>
              <Link
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3 text-white transition-colors hover:bg-blue-700"
              >
                Me contacter
                <Icon icon="solar:arrow-right-up-linear" width="18" height="18" />
              </Link>
            </div>
          </div>

          <div className="shrink-0 border-b border-solid border-dark_border py-10 sm:col-span-6 sm:flex sm:min-h-25 sm:items-center sm:justify-center sm:border-b-0 md:col-span-4 md:border-r">
            <div className="flex flex-col items-center md:items-start">
              <span className="inline-block pb-4 text-lg font-bold text-white">
                Contact
              </span>
              <div className="flex flex-col items-center pb-5 sm:block">
                <p className="text-base font-bold text-white">Téléphone</p>
                <Link
                  href={site.phoneHref}
                  className="text-2xl text-white/50 transition-colors hover:text-white"
                >
                  {site.phoneDisplay}
                </Link>
              </div>
              <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-3">
                <p className="text-base font-bold text-white">E-mail</p>
                <Link
                  href={`mailto:${site.email}`}
                  className="break-all text-xl text-white/50 transition-colors hover:text-white"
                >
                  {site.email}
                </Link>
              </div>
              <div>
                <ul className="mt-[1.875rem] flex items-center gap-3">
                  {socialLinks.map((link) => {
                    const isExternal = link.href.startsWith('http');
                    return (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                          aria-label={link.label}
                          title={link.label}
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/60 transition-colors hover:bg-primary hover:text-white"
                        >
                          <Icon icon={link.icon} width="20" height="20" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-solid border-dark_border py-10 sm:flex sm:items-center sm:justify-end md:col-span-4 md:min-h-25 md:border-none">
            <div className="w-full text-center sm:w-3/4 sm:text-start">
              <span className="inline-block pb-3 text-2xl font-bold text-white">
                Mon parcours en PDF
              </span>
              <p className="pb-6 text-base text-white/50">
                Retrouvez mon profil, mes compétences et mes formations dans un
                document prêt à partager.
              </p>
              <a
                href={site.cvPath}
                download
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-midnight_text transition-colors hover:bg-Sky-blue-mist"
              >
                <Icon icon="solar:download-minimalistic-outline" width="18" height="18" />
                Télécharger le CV
              </a>
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-white/40 sm:justify-start">
                <Icon icon="solar:map-point-linear" width="16" height="16" />
                {site.location}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 border-t border-solid border-dark_border p-7 text-center md:gap-0">
        <div>
          <ul className="mb-4 flex flex-wrap items-center justify-center gap-3 sm:gap-7">
            {navigation.map((item) => (
              <li key={item.href} className="text-base text-white/50">
                <Link href={item.href} className="transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-base text-white/50">
            © {new Date().getFullYear()} {site.fullName} · BIBA. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
