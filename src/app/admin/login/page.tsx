import type { Metadata } from 'next';
import LoginForm from '@/components/Admin/LoginForm';

export const metadata: Metadata = {
  title: 'Connexion',
};

export default function AdminLoginPage() {
  return <LoginForm />;
}
