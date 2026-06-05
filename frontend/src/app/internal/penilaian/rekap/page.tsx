'use client';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

import { Crown, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useApi } from '@/lib/use-api';

export default function RekapPage() {
  const { data, isLoading } = useApi<{ mvpBulanan: Array<{ bulan: string; namaMvp: string; skor: number }>; mvpTally: Array<{ nama: string; totalMvp: number }> }>('/api/penilaian/rekap');

  if (isLoading) return <LoadingSpinner />;

  const mvpBulanan = data?.mvpBulanan ?? [];
  const mvpTally = data?.mvpTally ?? [];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <Link href="/internal/penilaian" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors">← Kembali ke Penilaian</Link>
      <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Crown className="text-primary" size={28} />Rekap MVP</h1><p className="text-sm text-neutral-500 mt-1">Riwayat MVP of the Month dan total perolehan per anggota.</p></div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">MVP per Bulan</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">Bulan</th><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">MVP</th><th className="px-5 py-3 text-right text-xs font-bold uppercase text-neutral-500">Skor</th></tr></thead>
            <tbody>
              {mvpBulanan.length === 0 ? (
                <tr><td colSpan={3} className="px-5 py-8 text-center text-neutral-500">Belum ada data MVP.</td></tr>
              ) : mvpBulanan.map((r: any) => (
                <tr key={r.bulan} className="border-b border-cream-100"><td className="px-5 py-3 font-semibold text-ink">{r.bulan}</td><td className="px-5 py-3"><span className="inline-flex items-center gap-1.5"><span className="text-yellow-500">⭐</span><span className="font-semibold text-ink">{r.namaMvp}</span></span></td><td className="px-5 py-3 text-right font-bold text-ink">{r.skor}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">Tally MVP</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th><th className="px-5 py-3 text-right text-xs font-bold uppercase text-neutral-500">Total MVP</th></tr></thead>
            <tbody>
              {mvpTally.length === 0 ? (
                <tr><td colSpan={2} className="px-5 py-8 text-center text-neutral-500">Belum ada data.</td></tr>
              ) : mvpTally.map((r: any) => (
                <tr key={r.nama} className="border-b border-cream-100"><td className="px-5 py-3 font-semibold text-ink">{r.nama}</td><td className="px-5 py-3 text-right font-bold text-ink">{r.totalMvp}x 🏆</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
