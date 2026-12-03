'use client'
import Link from 'next/link';
import type { HeaderItem } from '@/types/menu';

const HeaderLink = ({ item }: { item: HeaderItem }) => {
  return (
    <Link
      href={item.href}
      className="site-link-underline flex py-2 text-base font-medium text-midnight_text transition-colors hover:text-primary dark:text-white dark:hover:text-primary"
    >
      {item.label}
    </Link>
  );
};

export default HeaderLink;
