import type { Metadata } from 'next';

import BrandingPanel from '@/components/login/BrandingPanel';
import LoginForm from '@/components/login/LoginForm';

export const metadata: Metadata = {
  title: 'LDK Al-Fath — Masuk',
  description:
    'Masuk ke ruang Al-Fath. Tempat bertumbuh bersama mahasiswa muslim Telkom University.',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen flex bg-cream-50">
      <BrandingPanel />

      {/* Form panel */}
      <section className="flex-1 flex items-center justify-center px-6 py-12 md:px-12 md:py-16">
        <LoginForm />
      </section>
    </main>
  );
}
