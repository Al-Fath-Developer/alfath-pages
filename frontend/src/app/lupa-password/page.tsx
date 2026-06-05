import type { Metadata } from 'next';

import BrandingPanel from '@/components/login/BrandingPanel';
import ForgotPasswordForm from '@/components/forgot-password/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'LDK Al-Fath — Lupa Password',
  description: 'Reset password akun LDK Al-Fath kamu lewat email.',
};

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen flex bg-cream-50">
      <BrandingPanel />

      <section className="flex-1 flex items-center justify-center px-6 py-12 md:px-12 md:py-16">
        <ForgotPasswordForm />
      </section>
    </main>
  );
}
