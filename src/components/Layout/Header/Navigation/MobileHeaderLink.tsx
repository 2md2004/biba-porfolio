'use client'
import Link from 'next/link';
import type { HeaderItem } from '@/types/menu';

const MobileHeaderLink = ({
  item,
  onNavigate,
}: {
  item: HeaderItem;
  onNavigate: () => void;
}) => {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className="block w-full rounded-md px-3 py-2.5 text-base font-medium text-midnight_text transition-colors hover:bg-section hover:text-primary dark:text-white dark:hover:bg-darkmode"
    >
      {item.label}
    </Link>
  );
};

export default MobileHeaderLink;
