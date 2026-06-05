'use client';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

import { useState, useEffect } from 'react';
import { Trophy, Crown, Star, TrendingUp, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/use-api';

export default function PenilaianPage() {
  const { user } = useAuth();
  const isPenilai = user.jabatan === 'KETUA' || user.jabatan === 'WAKIL_KETUA' || user.jabatan === 'SEKBEND' || user.jabatan === 'KEPALA_BIDANG' || user.jabatan === 'WAKIL_KEPALA_BIDANG' || user.jabatan === 'SEKBEND_BIDANG';

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState(currentMonth);
  const { data, isLoading } = useApi(`/api/penilaian?month=${month}`);

  const entries = (data ?? []) as Array<{
    id: string; anggotaId: string; nama: string;
    kehadiran: Array<{ eventId: string; eventName: string; hadir: boolean }>;
    totalAgenda: number; jumlahHadir: number; persenHadir: number;
    kontribusi: { diskusi: number; inisiatif: number; tugas: number; kerjasama: number; komunikasi: number };
    skorKontribusi: number; kas: boolean;
    skorTotal: number; peringkat: number; isMvp: boolean; isComplete: boolean;
    komentar: string | null;
  }>;

  const mvp = entries[0];

  const months = [
    { value: `${now.getFullYear()}-01`, label: 'Januari' },
    { value: `${now.getFullYear()}-02`, label: 'Februari' },
    { value: `${now.getFullYear()}-03`, label: 'Maret' },
    { value: `${now.getFullYear()}-04`, label: 'April' },
    { value: `${now.getFullYear()}-05`, label: 'Mei' },
    { value: `${now.getFullYear()}-06`, label: 'Juni' },
    { value: `${now.getFullYear()}-07`, label: 'Juli' },
    { value: `${now.getFullYear()}-08`, label: 'Agustus' },
    { value: `${now.getFullYear()}-09`, label: 'September' },
    { value: `${now.getFullYear()}-10`, label: 'Oktober' },
    { value: `${now.getFullYear()}-11`, label: 'November' },
    { value: `${now.getFullYear()}-12`, label: 'Desember' },
  ];

  const bulanLabel = months.find((m) => m.value === month)?.label || month;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Trophy className="text-primary" size={28} />Penilaian Bulanan</h1>
          <p className="text-sm text-neutral-500 mt-1">MVP of the Month — Al-Fath FIF · {entries.length} anggota</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select value={month} onChange={(e) => setMonth(e.target.value)} className="text-sm bg-white border border-cream-200 rounded-lg px-4 py-2.5 font-semibold text-ink focus:outline-none focus:border-primary">
            {months.map((m) => <option key={m.value} value={m.value}>{m.label} {now.getFullYear()}</option>)}
          </select>
          {isPenilai && (
            <Link href="/internal/penilaian/input" className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">Input Penilaian</Link>
          )}
        </div>
      </div>

      {mvp && (
        <div className="bg-gradient-to-r from-yellow-50 to-cream-50 rounded-xl border border-yellow-200 p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-yellow-100 flex items-center justify-center text-3xl flex-shrink-0">⭐</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1"><Crown size={14} className="text-yellow-600" /><span className="text-xs font-bold uppercase text-yellow-700">MVP {bulanLabel} {now.getFullYear()}</span></div>
            <h2 className="text-xl font-bold text-ink">{mvp.nama}</h2>
            <p className="text-sm text-neutral-500 mt-0.5">Skor Total: <span className="font-bold text-primary">{mvp.skorTotal}</span> / 100</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
          <h2 className="font-bold text-ink flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Leaderboard — {bulanLabel} {now.getFullYear()}</h2>
          <Link href="/internal/penilaian/rekap" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Rekap →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-100 bg-cream-50">
                <th className="px-3 py-3 text-left text-xs font-bold uppercase text-neutral-500 w-8">#</th>
                <th className="px-3 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Hadir<span className="text-neutral-400"> (25%)</span></th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Diskusi</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Inisiatif</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Tugas</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Kerjasama</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Komunikasi</th>
                <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Skor<span className="text-neutral-400"> (65%)</span></th>
                <th className="px-3 py-3 text-center text-xs font-bold uppercase text-neutral-500">Kas</th>
                <th className="px-3 py-3 text-right text-xs font-bold uppercase text-neutral-500">Total</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => {
                const k = e.kontribusi || { diskusi: 0, inisiatif: 0, tugas: 0, kerjasama: 0, komunikasi: 0 };
                return (
                  <tr key={e.anggotaId} className={`border-b border-cream-100 hover:bg-cream-50 transition-colors ${e.isMvp ? 'bg-yellow-50/50' : ''}`}>
                    <td className="px-3 py-3 font-bold text-neutral-400">{e.isMvp ? <Star size={14} className="text-yellow-500" /> : e.peringkat}</td>
                    <td className="px-3 py-3 font-semibold text-ink text-xs">
                      {e.nama}
                      {e.komentar && isPenilai && <span className="ml-1 text-primary cursor-help" title={e.komentar}>💬</span>}
                    </td>
                    <td className="px-2 py-3 text-center text-neutral-600 text-xs">{e.persenHadir}%</td>
                    <td className="px-2 py-3 text-center text-xs text-ink">{k.diskusi}</td>
                    <td className="px-2 py-3 text-center text-xs text-ink">{k.inisiatif}</td>
                    <td className="px-2 py-3 text-center text-xs text-ink">{k.tugas}</td>
                    <td className="px-2 py-3 text-center text-xs text-ink">{k.kerjasama}</td>
                    <td className="px-2 py-3 text-center text-xs text-ink">{k.komunikasi}</td>
                    <td className="px-2 py-3 text-center font-semibold text-primary text-xs">{e.skorKontribusi}</td>
                    <td className="px-3 py-3 text-center">{e.kas ? <span className="text-[10px] font-bold text-green-600">✓</span> : <span className="text-[10px] font-bold text-primary">✗</span>}</td>
                    <td className="px-3 py-3 text-right font-bold text-ink">{e.skorTotal}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-cream-100 text-center">
          <p className="text-xs text-neutral-400">
            Formula: (Hadir × 0.25) + (Rata-rata Kontribusi × 0.65) + (Kas × 0.10) | Kontribusi: 1–5 per aspek
          </p>
        </div>
      </div>
    </div>
  );
}
