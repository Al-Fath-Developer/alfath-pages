'use client';

import type { ReactNode } from 'react';
import InternalShell from '@/components/internal/shell/InternalShell';
import {useEffect} from 'react';
import {useAuth} from '@/lib/auth-context';
import {useRouter} from 'next/navigation';

// Layout utama untuk halaman internal aplikasi, yang membungkus semua halaman internal dengan AuthProvider dan InternalShell.
// AuthProvider digunakan untuk menyediakan konteks autentikasi ke seluruh aplikasi, sementara InternalShell adalah komponen yang menyediakan struktur dasar untuk halaman internal.
// Di dalam useEffect, kita mengatur token getter untuk apiClient agar dapat mengambil token akses dari konteks autentikasi saat melakukan permintaan ke backend.
// Dengan menggunakan layout ini, semua halaman internal akan memiliki akses ke status autentikasi pengguna dan dapat menggunakan apiClient untuk berkomunikasi dengan backend secara aman.

function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

 useEffect(() => {                     // ← Cek di useEffect, bukan langsung
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);


  if(isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return null;              // ← Return null tanpa redirect
  return <>{children}</>;
}


export default function InternalLayout({ children }: { children: ReactNode }) {
  return (
      <AuthGuard>
        <InternalShell>{children}</InternalShell>
      </AuthGuard>
  );
}
