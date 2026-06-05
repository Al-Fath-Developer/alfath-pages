'use client';
import ErrorAlert from '@/components/shared/ErrorAlert';
import StatusBadge from '@/components/badges/StatusBadge';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, QrCode, Users, Calendar, Clock, Pencil, Trash2, X, Loader2 } from 'lucide-react';

import { useApi, useMutate } from '@/lib/use-api';

const statusBadge: Record<string, { label: string; cls: string }> = {
  HADIR: { label: 'Hadir', cls: 'bg-green-100 text-green-700' },
  IZIN: { label: 'Izin', cls: 'bg-yellow-100 text-yellow-700' },
  ALPA: { label: 'Alpa', cls: 'bg-primary-soft text-primary' },
  BELUM: { label: 'Belum', cls: 'bg-neutral-100 text-neutral-500' },
};

export default function AdminAbsensiDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { data: event, isLoading, refetch } = useApi<any>(`/api/absensi/admin/events/${id}`);
  const { mutate } = useMutate();

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTimeHH, setEditTimeHH] = useState('');
  const [editTimeMM, setEditTimeMM] = useState('');
  const [editEndTimeHH, setEditEndTimeHH] = useState('');
  const [editEndTimeMM, setEditEndTimeMM] = useState('');
  const [marking, setMarking] = useState(false);
  const { saveError, setSaveError } = useSaveError();

  if (isLoading) return <LoadingSpinner />;
  if (!event) return <div className="p-8 text-center"><p className="text-ink font-bold">Event tidak ditemukan.</p><button type="button" onClick={() => router.push('/internal/absensi/admin')} className="text-sm text-primary mt-2">← Kembali</button></div>;

  const kader = (event.kader ?? []) as Array<{ kaderId: string; kaderName: string; bidang: string; status: string; note: string | null }>;
  const hadir = kader.filter((r) => r.status === 'HADIR').length;
  const izin = kader.filter((r) => r.status === 'IZIN').length;
  const alpa = kader.filter((r) => r.status === 'ALPA').length;
  const belum = kader.filter((r) => r.status === 'BELUM').length;

  async function handleMark(kaderId: string, status: string) {
    setMarking(true);
    setSaveError(null);
    try {
      await mutate(`/api/absensi/admin/events/${id}/mark`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: [{ userId: kaderId, status }] }),
      });
      refetch();
    } catch { setSaveError('Gagal menandai absensi'); }
    setMarking(false);
  }

  function openEdit() {
    setEditTitle(event.title);
    setEditDesc(event.description ?? '');
    setEditDate(event.date.split('T')[0]);
    const startTime = event.date.split('T')[1]?.slice(0, 5) ?? '';
    const [sh, sm] = startTime.split(':');
    setEditTimeHH(sh || '');
    setEditTimeMM(sm || '');
    const endRaw = event.endDate ? event.endDate.split('T')[1]?.slice(0, 5) ?? '' : '';
    const [eh, em] = endRaw.split(':');
    setEditEndTimeHH(eh || '');
    setEditEndTimeMM(em || '');
    setEditOpen(true);
  }

  async function saveEdit() {
    if (!editTitle.trim()) return;
    setSaveError(null);
    const startStr = `${editTimeHH.padStart(2, '0')}:${editTimeMM.padStart(2, '0')}`;
    const endStr = editEndTimeHH || editEndTimeMM ? `${editEndTimeHH.padStart(2, '0')}:${editEndTimeMM.padStart(2, '0')}` : null;
    try {
      await mutate(`/api/absensi/admin/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle.trim(), description: editDesc || null, eventDate: `${editDate}T${startStr}:00`, ...(endStr ? { eventEndDate: `${editDate}T${endStr}:00` } : {}) }),
      });
      setEditOpen(false);
      refetch();
    } catch { setSaveError('Gagal menyimpan event'); }
  }

  async function handleDelete() {
    if (!confirm('Hapus event ini?')) return;
    setSaveError(null);
    try {
      await mutate(`/api/absensi/admin/events/${id}`, { method: 'DELETE' });
      router.push('/internal/absensi/admin');
    } catch { setSaveError('Gagal menghapus event'); }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <button type="button" onClick={() => router.push('/internal/absensi/admin')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"><ArrowLeft size={14} />Kembali ke daftar event</button>
      <ErrorAlert message={saveError} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-ink">{event.title}</h1>
              <button type="button" onClick={openEdit} className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-primary rounded"><Pencil size={15} /></button>
              <button type="button" onClick={handleDelete} className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-primary rounded"><Trash2 size={15} /></button>
            </div>
            <div className="flex items-center gap-4 text-sm text-neutral-500 flex-wrap">
              <span className="flex items-center gap-1"><Calendar size={14} />{new Date(event.date).toLocaleDateString('id-ID')}</span>
              <span className="flex items-center gap-1"><Users size={14} />{hadir + izin + alpa} hadir dari {kader.length} kader</span>
            </div>
            {event.description && <p className="text-sm text-neutral-600 mt-2">{event.description}</p>}
          </div>
          {event.qrToken && (
            <div className="flex flex-col items-center gap-2 p-4 bg-cream-50 rounded-xl border border-cream-200">
              <QrCode size={48} className="text-primary" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">QR Aktif</p>
              <p className="text-xs font-mono text-neutral-600 bg-white px-2 py-1 rounded">{event.qrToken}</p>
            </div>
          )}
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t border-cream-100">
          <div className="text-center"><p className="text-lg font-bold text-ink">{kader.length}</p><p className="text-[10px] text-neutral-500 uppercase">Total</p></div>
          <div className="text-center"><p className="text-lg font-bold text-green-600">{hadir}</p><p className="text-[10px] text-neutral-500 uppercase">Hadir</p></div>
          <div className="text-center"><p className="text-lg font-bold text-yellow-600">{izin}</p><p className="text-[10px] text-neutral-500 uppercase">Izin</p></div>
          <div className="text-center"><p className="text-lg font-bold text-primary">{alpa}</p><p className="text-[10px] text-neutral-500 uppercase">Alpa</p></div>
          <div className="text-center"><p className="text-lg font-bold text-neutral-400">{belum}</p><p className="text-[10px] text-neutral-500 uppercase">Belum</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">Daftar Kehadiran</h2></div>
        {marking && <div className="px-5 py-2 text-xs text-primary bg-primary-soft">Menyimpan...</div>}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">Bidang</th><th className="px-5 py-3 text-left text-xs font-bold uppercase text-neutral-500">Status</th></tr></thead>
            <tbody>
              {kader.map((r) => (
                <tr key={r.kaderId} className="border-b border-cream-100 hover:bg-cream-50 transition-colors">
                  <td className="px-5 py-3 font-semibold text-ink">{r.kaderName}</td>
                  <td className="px-5 py-3 text-neutral-500">{r.bidang}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1">
                      {(['HADIR', 'IZIN', 'ALPA'] as string[]).map((s) => (
                        <button key={s} type="button" onClick={() => handleMark(r.kaderId, s)} disabled={marking}
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full transition-colors ${r.status === s ? `${statusBadge[s].cls} cursor-default` : 'text-neutral-400 hover:bg-cream-100 cursor-pointer'}`}>
                          {statusBadge[s].label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {editOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setEditOpen(false)} className="fixed inset-0 bg-ink/40 z-40" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm pointer-events-auto">
                <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between"><h2 className="font-bold text-ink">Edit Event</h2><button type="button" onClick={() => setEditOpen(false)} className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg"><X size={16} /></button></div>
                <div className="px-5 py-5 space-y-4">
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Judul</label><input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label><textarea rows={2} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary resize-none" /></div>
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Tanggal</label><input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-sm font-bold text-ink mb-1.5">Jam Mulai</label>
                      <div className="flex items-center gap-1">
                        <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={editTimeHH} onChange={(e) => setEditTimeHH(e.target.value.slice(0, 2))} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                        <span className="text-sm font-bold text-neutral-400">:</span>
                        <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={editTimeMM} onChange={(e) => setEditTimeMM(e.target.value.slice(0, 2))} className="flex-1 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                      </div>
                    </div>
                    <div><label className="block text-sm font-bold text-ink mb-1.5">Jam Selesai</label>
                      <div className="flex items-center gap-1">
                        <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={editEndTimeHH} onChange={(e) => setEditEndTimeHH(e.target.value.slice(0, 2))} className="flex-1 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                        <span className="text-sm font-bold text-neutral-400">:</span>
                        <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={editEndTimeMM} onChange={(e) => setEditEndTimeMM(e.target.value.slice(0, 2))} className="flex-1 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2"><button type="button" onClick={() => setEditOpen(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button><button type="button" onClick={saveEdit} disabled={!editTitle.trim()} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${editTitle.trim() ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button></div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
