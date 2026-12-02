import { getImgPath } from '@/utils/image';
import Image from 'next/image';
import Link from 'next/link';

const Logo = () => {
  return (
    <Link href="/" aria-label="BIBA — Retour à l’accueil">
      <Image
        src={getImgPath('/images/logo/biba-logo.png')}
        alt="BIBA"
        width={150}
        height={48}
        className="h-9 w-auto dark:hidden"
        priority
      />
      <Image
        src={getImgPath('/images/logo/biba-logo-white.png')}
        alt="BIBA"
        width={150}
        height={48}
        className="hidden h-9 w-auto dark:block"
        priority
      />
    </Link>
  );
};

export default Logo;
