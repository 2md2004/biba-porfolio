import { getImgPath } from '@/utils/image';
import Image from 'next/image';
import Link from 'next/link';
import type { site as siteContent } from '@/content/site';

const Logo = ({ site }: { site: typeof siteContent }) => {
  return (
    <Link href="/" aria-label="BIBA — Retour à l’accueil">
      <Image
        src={getImgPath(site.logoPath)}
        alt={site.brand}
        width={150}
        height={48}
        className="h-9 w-auto dark:hidden"
        priority
      />
      <Image
        src={getImgPath(site.logoWhitePath)}
        alt={site.brand}
        width={150}
        height={48}
        className="hidden h-9 w-auto dark:block"
        priority
      />
    </Link>
  );
};

export default Logo;
