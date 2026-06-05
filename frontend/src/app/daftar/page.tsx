import type { Metadata } from 'next';

import BrandingPanel from '@/components/login/BrandingPanel';
import RegisterForm from '@/components/register/RegisterForm';

export const metadata: Metadata = {
  title: 'LDK Al-Fath — Daftar',
  description:
    'Buat akun untuk mulai menjelajah ruang publik LDK Al-Fath: artikel, collab, dan event.',
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen flex bg-cream-50">
      <BrandingPanel />

      <section className="flex-1 flex items-center justify-center px-6 py-12 md:px-12 md:py-16">
        <RegisterForm />
      </section>
    </main>
  );
}
