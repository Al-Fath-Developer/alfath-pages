'use client';
import JabatanBadge from '@/components/badges/JabatanBadge';
import StatusBadge from '@/components/badges/StatusBadge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, User, Activity, ClipboardCheck, HandHeart, Target, Loader2,
} from 'lucide-react';

import { useApi, useMutate } from '@/lib/use-api';
import EditKaderModal from '@/components/internal/kader/EditKaderModal';

const statusBadge: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-700' },
  PENDING: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700' },
  INACTIVE: { label: 'Inactive', cls: 'bg-neutral-100 text-neutral-700' },
  ALUMNI: { label: 'Alumni', cls: 'bg-blue-100 text-blue-700' },
  RESIGNED: { label: 'Resigned', cls: 'bg-primary-soft text-primary' },
};

const levelBadge: Record<string, string> = {
  MULA: 'bg-neutral-100 text-neutral-700',
  MUDA: 'bg-blue-100 text-blue-700',
  MADYA: 'bg-purple-100 text-purple-700',
  PURNA: 'bg-primary-soft text-primary',
};

const jabatanBadge: Record<string, string> = {
  KETUA: 'bg-primary-soft text-primary', WAKIL_KETUA: 'bg-primary-soft text-primary', SEKBEND: 'bg-primary-soft text-primary',
  KEPALA_BIDANG: 'bg-blue-100 text-blue-700', WAKIL_KEPALA_BIDANG: 'bg-blue-100 text-blue-700', SEKBEND_BIDANG: 'bg-blue-100 text-blue-700',
  ANGGOTA: 'bg-neutral-100 text-neutral-700',
};

type Tab = 'profil' | 'keaktifan' | 'absensi' | 'mutabaah' | 'task';

const tabs: Array<{ key: Tab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { key: 'profil', label: 'Profil', icon: User },
  { key: 'keaktifan', label: 'Keaktifan', icon: Activity },
  { key: 'absensi', label: 'Absensi', icon: ClipboardCheck },
  { key: 'mutabaah', label: 'Mutabaah', icon: HandHeart },
  { key: 'task', label: 'Task', icon: Target },
];

export default function KaderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [tab, setTab] = useState<Tab>('profil');
  const [editOpen, setEditOpen] = useState(false);

  const { data: kader, isLoading, refetch } = useApi<any>(`/api/kader/${id}`);
  const { mutate } = useMutate();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!kader) {
    return (
      <div className="p-8 text-center">
        <p className="text-ink font-bold">Anggota tidak ditemukan.</p>
        <button type="button" onClick={() => router.push('/internal/kader')} className="text-sm text-primary mt-2">← Kembali ke daftar anggota</button>
      </div>
    );
  }

  const absensiRecords = (kader.absensi ?? []) as Array<{ id: string; eventName: string; date: string; method: string; status: string }>;
  const hadir = absensiRecords.filter((r: any) => r.status === 'HADIR').length;
  const izin = absensiRecords.filter((r: any) => r.status === 'IZIN').length;
  const alpa = absensiRecords.filter((r: any) => r.status === 'ALPA').length;

  const keaktifanScores = (kader.keaktifan ?? []) as Array<{ totalScore: number; periodMonth: string }>;
  const latestScore = keaktifanScores[0]?.totalScore ?? 0;

  async function handleSaveKader(_id: string, data: any) {
    await mutate(`/api/kader/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    setEditOpen(false);
    refetch();
  }

  async function handleNonaktifkan() {
    await mutate(`/api/kader/${id}/nonaktifkan`, { method: 'PUT' });
    refetch();
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <button type="button" onClick={() => router.push('/internal/kader')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors">
        <ArrowLeft size={14} /> Kembali ke Semua Anggota
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-6">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="w-14 h-14 rounded-full bg-cream-100 flex items-center justify-center text-xl font-bold text-neutral-600 flex-shrink-0">{kader.name.charAt(0)}</div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-ink">{kader.name}</h1>
            <p className="text-sm text-neutral-500 mt-0.5">{kader.nim} · Angkatan {kader.angkatan}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusBadge[kader.status]?.cls || ''}`}>● {statusBadge[kader.status]?.label || kader.status}</span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${jabatanBadge[kader.jabatan] || ''}`}>{kader.jabatan}</span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${levelBadge[kader.level] || ''}`}>{kader.level}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditOpen(true)} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors px-3 py-1.5 border border-cream-200 hover:border-primary rounded-lg">Edit Profil</button>
            <button type="button" onClick={handleNonaktifkan} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors px-3 py-1.5 border border-cream-200 hover:border-primary rounded-lg">Nonaktifkan</button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-3 py-2 border-b border-cream-100 flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.key} type="button" onClick={() => setTab(t.key)} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${tab === t.key ? 'bg-ink text-white' : 'text-neutral-600 hover:bg-cream-50'}`}>
                <Icon size={12} /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="px-5 py-5">
          {tab === 'profil' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Bidang</p><p className="text-sm font-semibold text-ink">{kader.bidang || '-'}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Jabatan</p><p className="text-sm font-semibold text-ink">{kader.jabatan}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Email</p><p className="text-sm text-ink">{kader.email}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">No Kontak</p><p className="text-sm text-ink">{kader.noKontak || '-'}</p></div>
              </div>
              <div className="space-y-3">
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">NIM</p><p className="text-sm font-semibold text-ink">{kader.nim || '-'}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Jurusan</p><p className="text-sm font-semibold text-ink">{kader.jurusan || '-'}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Angkatan</p><p className="text-sm font-semibold text-ink">{kader.angkatan}</p></div>
                <div className="bg-cream-50 rounded-lg p-3"><p className="text-[10px] font-bold uppercase text-neutral-500 mb-0.5">Level</p><p className="text-sm font-semibold text-ink">{kader.level}</p></div>
              </div>
            </div>
          )}

          {tab === 'keaktifan' && (
            <div className="space-y-4">
              <div className="bg-cream-50 rounded-lg p-4 text-center">
                <p className="text-4xl font-bold text-ink">{Math.round(latestScore)}</p>
                <p className="text-sm text-neutral-500 mt-1">Skor Keaktifan Bulan Ini</p>
              </div>
              <div className="space-y-2">
                {keaktifanScores.slice(0, 6).map((s: any) => (
                  <div key={s.periodMonth} className="flex items-center justify-between bg-cream-50 rounded-lg p-3">
                    <span className="text-sm text-ink">{s.periodMonth}</span>
                    <span className="font-bold text-ink">{Math.round(s.totalScore)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'absensi' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-cream-50 rounded-lg p-3 text-center"><p className="text-xs text-neutral-500 mb-1">Total</p><p className="text-xl font-bold text-ink">{absensiRecords.length}</p></div>
                <div className="bg-cream-50 rounded-lg p-3 text-center"><p className="text-xs text-neutral-500 mb-1">Hadir</p><p className="text-xl font-bold text-green-600">{hadir}</p></div>
                <div className="bg-cream-50 rounded-lg p-3 text-center"><p className="text-xs text-neutral-500 mb-1">Izin / Alpa</p><p className="text-xl font-bold text-ink">{izin}/{alpa}</p></div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-cream-100"><th className="px-3 py-2 text-left text-xs font-bold text-neutral-500">Event</th><th className="px-3 py-2 text-left text-xs font-bold text-neutral-500">Tanggal</th><th className="px-3 py-2 text-left text-xs font-bold text-neutral-500">Status</th></tr></thead>
                  <tbody>
                    {absensiRecords.length === 0 ? (
                      <tr><td colSpan={3} className="px-3 py-8 text-center text-neutral-500">Belum ada data absensi.</td></tr>
                    ) : absensiRecords.map((r: any) => (
                      <tr key={r.id} className="border-b border-cream-100 last:border-b-0">
                        <td className="px-3 py-2 text-ink">{r.eventName}</td>
                        <td className="px-3 py-2 text-neutral-500 text-xs">{new Date(r.date).toLocaleDateString('id-ID')}</td>
                        <td className="px-3 py-2">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'mutabaah' && (
            <div className="text-center py-8">
              <span className="text-4xl block mb-3">🤲</span>
              <p className="font-semibold text-ink mb-2">Lihat Mutabaah Lengkap</p>
              <p className="text-sm text-neutral-500 mb-4">Buka halaman mutabaah untuk melihat riwayat lengkap amalan kader ini.</p>
              <button type="button" onClick={() => router.push('/internal/mutabaah')} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><HandHeart size={14} /> Buka Mutabaah</button>
            </div>
          )}

          {tab === 'task' && (
            <div className="space-y-3">
              {(kader.tasks ?? []).length === 0 ? (
                <p className="text-sm text-neutral-500 text-center py-8">Belum ada task.</p>
              ) : (kader.tasks ?? []).map((t: any) => (
                <div key={t.id} className="bg-cream-50 rounded-lg p-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.title}</p>
                    <p className="text-xs text-neutral-500">{t.prokerTitle}</p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${t.status === 'DONE' ? 'bg-green-100 text-green-700' : t.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-neutral-100 text-neutral-700'}`}>{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <EditKaderModal isOpen={editOpen} onClose={() => setEditOpen(false)} kader={kader} onSave={handleSaveKader} />
    </div>
  );
}
