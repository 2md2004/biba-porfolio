import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { getImgPath } from '@/utils/image';
import type {
  navigation as NavigationContent,
  site as SiteContent,
  socialLinks as SocialLinksContent,
} from '@/content/site';
const Footer = ({
  navigation,
  site,
  socialLinks,
}: {
  navigation: typeof NavigationContent;
  site: typeof SiteContent;
  socialLinks: typeof SocialLinksContent;
}) => {
  return (
    <footer className="relative z-1 border-t border-dark_border bg-darkmode">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="flex items-center justify-center border-b border-dark_border pb-8 pt-32 text-center md:col-span-4 md:justify-start md:border-b-0 md:border-r md:py-10 md:pr-8 md:pt-10 md:text-left">
            <div className="w-full">
              <Link href="/" className="inline-flex">
                <Image
                  src={getImgPath(site.logoWhitePath)}
                  alt={site.brand}
                  width={150}
                  height={48}
                  className="h-10 w-auto"
                  unoptimized
                />
              </Link>
              <h2 className="py-6 text-2xl font-bold leading-tight text-white sm:text-3xl md:py-8 md:text-[34px]">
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

          <div className="border-b border-dark_border py-8 md:col-span-4 md:flex md:items-center md:justify-center md:border-b-0 md:border-r md:px-8 md:py-10">
            <div className="flex flex-col items-center text-center md:items-start md:text-left">
              <div className="flex flex-col items-center pb-5 md:items-start">
                <p className="text-base font-bold text-white">Téléphone</p>
                <Link
                  href={site.phoneHref}
                  className="text-xl text-white/50 transition-colors hover:text-white sm:text-2xl"
                >
                  {site.phoneDisplay}
                </Link>
              </div>
              <div className="flex flex-col items-center gap-1 md:items-start md:gap-3">
                <p className="text-base font-bold text-white">E-mail</p>
                <Link
                  href={`mailto:${site.email}`}
                  className="break-all text-base text-white/50 transition-colors hover:text-white sm:text-lg"
                >
                  {site.email}
                </Link>
              </div>
              {socialLinks.length > 0 && (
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
              )}
            </div>
          </div>

          <div className="flex items-center justify-center py-8 text-center md:col-span-4 md:justify-end md:py-10 md:pl-8 md:text-left">
            <div className="w-full">
              <span className="inline-block pb-3 text-xl font-bold text-white sm:text-2xl">
                Mon parcours en PDF
              </span>
              <p className="mx-auto max-w-md pb-6 text-base text-white/50 md:mx-0">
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
              <p className="mt-4 flex items-center justify-center gap-2 text-sm text-white/40 md:justify-start">
                <Icon icon="solar:map-point-linear" width="16" height="16" />
                {site.location}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-dark_border">
        <div className="container mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 pb-24 pt-6 text-center sm:pt-7 md:flex-row md:justify-between md:gap-6 md:pb-7 md:pt-7">
          <nav aria-label="Navigation de pied de page">
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-7">
              {navigation.map((item) => (
                <li key={item.href} className="text-base text-white/50">
                  <Link href={item.href} className="transition-colors hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-sm text-white/50 sm:text-base">
            © {new Date().getFullYear()} {site.fullName} · BIBA. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
