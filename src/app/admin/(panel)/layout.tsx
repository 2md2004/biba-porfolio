import { AdminDataProvider } from '@/lib/admin/store';
import { ToastProvider } from '@/components/Admin/ui';
import AdminShell from '@/components/Admin/AdminShell';
import { requireAdmin } from '@/lib/admin/require-admin';

export const dynamic = 'force-dynamic';

export default async function AdminPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireAdmin();

  return (
    <AdminDataProvider>
      <ToastProvider>
        <AdminShell userEmail={user.email ?? ''}>{children}</AdminShell>
      </ToastProvider>
    </AdminDataProvider>
  );
}
