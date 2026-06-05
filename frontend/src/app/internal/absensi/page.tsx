'use client';
import StatusBadge from '@/components/badges/StatusBadge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

import { ClipboardCheck, ClipboardList, Loader2 } from 'lucide-react';
import { useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/use-api';

const statusBadge: Record<string, { label: string; cls: string }> = {
  HADIR: { label: 'Hadir', cls: 'bg-green-100 text-green-700' },
  IZIN: { label: 'Izin', cls: 'bg-yellow-100 text-yellow-700' },
  ALPA: { label: 'Alpa', cls: 'bg-primary-soft text-primary' },
};

export default function AbsensiPage() {
  const { data, isLoading } = useApi<{ stats: any; data: any[] }>('/api/absensi/my');
  const records = data?.data ?? [];
  const stats = data?.stats ?? { total: 0, hadir: 0, izin: 0, alpa: 0, hadirPercentage: 0 };
  const [filterStatus, setFilterStatus] = useState('');

  const filtered = filterStatus ? records.filter((r: any) => r.status === filterStatus) : records;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-1 flex items-center gap-2"><ClipboardCheck className="text-primary" size={28} />Absensi Saya</h1>
        <p className="text-sm text-neutral-500">Riwayat kehadiranmu di kegiatan Al-Fath.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Total Event</p><p className="text-3xl font-bold text-ink">{stats.total}</p></div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Hadir</p><p className="text-3xl font-bold text-green-600">{stats.hadir}</p><p className="text-xs text-neutral-500 mt-1">{stats.hadirPercentage}% tingkat kehadiran</p></div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Status Lain</p>
          <div className="flex items-center gap-4"><span className="text-sm text-yellow-600 font-bold">Izin: {stats.izin}</span><span className="text-sm text-primary font-bold">Alpa: {stats.alpa}</span></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100 flex items-center gap-3">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2">
            <option value="">Semua Status</option><option value="HADIR">Hadir</option><option value="IZIN">Izin</option><option value="ALPA">Alpa</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50">
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Event</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Tanggal</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Metode</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-12 text-center text-neutral-500">Belum ada riwayat absensi.</td></tr>
              ) : filtered.map((r: any) => (
                <tr key={r.id} className="border-b border-cream-100 hover:bg-cream-50">
                  <td className="px-4 py-3 font-semibold text-ink">{r.eventName}</td>
                  <td className="px-4 py-3 text-neutral-600 text-xs">{new Date(r.date).toLocaleDateString('id-ID')}</td>
                  <td className="px-4 py-3 text-neutral-600 text-xs">{r.method === 'QR' ? 'QR Code' : 'Manual'}</td>
                  <td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusBadge[r.status]?.cls || ''}`}>{statusBadge[r.status]?.label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
