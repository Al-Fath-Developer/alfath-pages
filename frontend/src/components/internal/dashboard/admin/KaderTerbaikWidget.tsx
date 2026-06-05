'use client';

import { Crown, Trophy, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useApi } from '@/lib/use-api';

interface KaderTerbaikWidgetProps {
  bidang?: string | null;
}

export default function KaderTerbaikWidget({ bidang }: KaderTerbaikWidgetProps) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const { data: penilaianData, isLoading } = useApi<any>(`/api/penilaian?month=${month}`);
  const { data: rekapData } = useApi<any>('/api/penilaian/rekap');

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  const penilaian = (penilaianData ?? []) as any[];
  const rekap = rekapData as any;
  const mvp = penilaian[0];
  const lastMvpBulanan = rekap?.mvpBulanan;
  const lastMvp = lastMvpBulanan?.[lastMvpBulanan?.length - 1];
  const top5 = penilaian.slice(1, 6);

  if (!mvp) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink flex items-center gap-2"><Trophy size={16} className="text-primary" />Kader Terbaik Bulan Ini</h2></div>
      <div className="px-5 py-4 border-b border-cream-100 bg-gradient-to-r from-yellow-50 to-cream-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-lg flex-shrink-0"><Crown size={16} className="text-yellow-600" /></div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5"><Crown size={12} className="text-yellow-600" /><span className="text-[10px] font-bold uppercase text-yellow-700">MVP {month}</span></div>
            <p className="font-bold text-ink">{mvp.nama}</p>
          </div>
          <div className="text-right"><p className="text-xl font-bold text-ink">{mvp.skorTotal}</p><p className="text-[10px] text-neutral-500">/ 100</p></div>
        </div>
      </div>
      {top5.length > 0 && (
        <div className="px-5 py-4 space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Top 5 Berikutnya</p>
          {top5.map((k: any, idx: number) => (
            <div key={k.anggotaId} className="flex items-center gap-3">
              <span className="text-sm font-bold text-neutral-400 w-5 text-center">{idx + 2}</span>
              <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-ink truncate">{k.nama}</p></div>
              <span className="text-sm font-bold text-ink">{k.skorTotal}</span>
            </div>
          ))}
        </div>
      )}
      <div className="px-5 py-3 border-t border-cream-100 text-right">
        <Link href="/internal/penilaian" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Penilaian Bulanan</Link>
      </div>
    </div>
  );
}
