import type { Metadata } from 'next';

import BrandingPanel from '@/components/login/BrandingPanel';
import ResetPasswordForm from '@/components/reset-password/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'LDK Al-Fath — Reset Password',
  description: 'Buat password baru untuk akun LDK Al-Fath kamu.',
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <main className="min-h-screen flex bg-cream-50">
      <BrandingPanel />

      <section className="flex-1 flex items-center justify-center px-6 py-12 md:px-12 md:py-16">
        <ResetPasswordForm token={token} />
      </section>
    </main>
  );
}
