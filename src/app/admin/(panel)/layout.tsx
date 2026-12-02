'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { AdminDataProvider, adminAuth } from '@/lib/admin/store';
import { ToastProvider } from '@/components/Admin/ui';
import AdminShell from '@/components/Admin/AdminShell';

export default function AdminPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (adminAuth.isSignedIn()) {
      setAuthorized(true);
    } else {
      setAuthorized(false);
      router.replace('/admin/login');
    }
  }, [router]);

  if (authorized !== true) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f4f7fb]">
        <Image
          src="/images/logo/biba-logo.png"
          alt="BIBA"
          width={150}
          height={48}
          className="h-9 w-auto"
        />
        <div className="flex items-center gap-2 text-sm font-medium text-grey">
          <Icon
            icon="solar:refresh-circle-linear"
            width={18}
            height={18}
            className="animate-spin text-primary"
          />
          {authorized === false ? 'Redirection vers la connexion…' : 'Chargement de l’espace admin…'}
        </div>
      </div>
    );
  }

  return (
    <AdminDataProvider>
      <ToastProvider>
        <AdminShell>{children}</AdminShell>
      </ToastProvider>
    </AdminDataProvider>
  );
}
