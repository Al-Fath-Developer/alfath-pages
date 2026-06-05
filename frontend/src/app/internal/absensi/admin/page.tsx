'use client';
import StatusBadge from '@/components/badges/StatusBadge';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

import { useState, useEffect } from 'react';
import { ClipboardList, Plus, QrCode, Users, Calendar, LayoutGrid, List, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useApi, useMutate } from '@/lib/use-api';
import EventFormModal from '@/components/internal/absensi/EventFormModal';

const statusBadge: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: 'Draft', cls: 'bg-neutral-100 text-neutral-700' },
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-700' },
  CLOSED: { label: 'Closed', cls: 'bg-blue-100 text-blue-700' },
};

type ViewMode = 'card' | 'list';

export default function AdminAbsensiPage() {
  const router = useRouter();
  const { data: rawEvents = [], isLoading, refetch } = useApi<any[]>('/api/absensi/admin/events');
  const events = rawEvents ?? [];
  const { mutate } = useMutate();
  const [view, setView] = useState<ViewMode>('card');
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const { saveError, setSaveError } = useSaveError();

  useEffect(() => {
    const saved = localStorage.getItem('alfath:absensi-admin-view') as ViewMode | null;
    if (saved === 'card' || saved === 'list') setView(saved);
  }, []);

  if (isLoading) return <LoadingSpinner />;

  async function handleCreateEvent(dto: { title: string; description: string; date: string; time: string; endTime: string; bidang: string; proker: string; enableQr: boolean }) {
    setSaveError(null);
    try {
      await mutate('/api/absensi/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: dto.title, description: dto.description || undefined,
          eventDate: `${dto.date}T${dto.time}:00`,
          eventEndDate: dto.endTime ? `${dto.date}T${dto.endTime}:00` : undefined,
          isQrEnabled: dto.enableQr,
          bidangId: dto.bidang || null,
        }),
      });
      setEventFormOpen(false);
      refetch();
    } catch { setSaveError('Gagal membuat event'); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus event ini?')) return;
    try { await mutate(`/api/absensi/admin/events/${id}`, { method: 'DELETE' }); refetch(); } catch {}
  }

  async function handleStatusChange(id: string, status: string) {
    try { await mutate(`/api/absensi/admin/events/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); refetch(); } catch {}
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><ClipboardList className="text-primary" size={28} />Kelola Absensi</h1><p className="text-sm text-neutral-500 mt-1">Atur event absensi dan pantau kehadiran kader.</p></div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 bg-cream-100 rounded-lg p-0.5">
            <button type="button" onClick={() => setView('card')} className={`p-2 rounded transition-colors ${view === 'card' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><LayoutGrid size={14} /></button>
            <button type="button" onClick={() => setView('list')} className={`p-2 rounded transition-colors ${view === 'list' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><List size={14} /></button>
          </div>
          <button type="button" onClick={() => setEventFormOpen(true)} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Event Baru</button>
        </div>
      </div>

      <ErrorAlert message={saveError} />

      {events.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-cream-100"><p className="text-neutral-500">Belum ada event absensi.</p></div>
      ) : view === 'card' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((ev: any) => (
            <div key={ev.id} onClick={() => router.push(`/internal/absensi/admin/${ev.id}`)} className="bg-white rounded-xl shadow-sm border border-cream-100 p-5 hover:border-primary/40 transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-ink group-hover:text-primary transition-colors">{ev.title}</h3>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusBadge[ev.status]?.cls || ''}`}>{statusBadge[ev.status]?.label || ev.status}</span>
              </div>
              <div className="space-y-1.5 text-xs text-neutral-500">
                <div className="flex items-center gap-1.5"><Calendar size={12} />{new Date(ev.date).toLocaleDateString('id-ID')}</div>
                <div className="flex items-center gap-1.5"><QrCode size={12} />{ev.isQrEnabled ? `QR: ${ev.qrToken?.slice(0, 8)}...` : 'Manual'}</div>
                <div className="flex items-center gap-1.5"><Users size={12} />Hadir: {ev.stats?.hadir ?? 0}</div>
                {ev.bidang ? (
                  <span className="inline-block text-[10px] font-semibold text-primary bg-primary-soft px-1.5 py-0.5 rounded">{ev.bidang.name}</span>
                ) : (
                  <span className="inline-block text-[10px] text-neutral-400">Umum</span>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-cream-100 flex gap-2">
                <button type="button" onClick={(e) => { e.stopPropagation(); router.push(`/internal/absensi/admin/${ev.id}`); }} className="text-xs font-semibold text-primary hover:text-primary-dark">Detail</button>
                <button type="button" onClick={(e) => { e.stopPropagation(); if (ev.status === 'ACTIVE') handleStatusChange(ev.id, 'CLOSED'); else handleStatusChange(ev.id, 'ACTIVE'); }} className="text-xs font-semibold text-neutral-500 hover:text-ink">{ev.status === 'ACTIVE' ? 'Tutup' : 'Buka'}</button>
                <button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="text-xs font-semibold text-primary/70 hover:text-primary">Hapus</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Event</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Tanggal</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Bidang</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Status</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Hadir</th><th className="px-4 py-3 w-20"></th></tr></thead>
            <tbody>
              {events.map((ev: any) => (
                <tr key={ev.id} onClick={() => router.push(`/internal/absensi/admin/${ev.id}`)} className="border-b border-cream-100 hover:bg-cream-50 cursor-pointer">
                  <td className="px-4 py-3 font-semibold text-ink">{ev.title}</td>
                  <td className="px-4 py-3 text-neutral-600 text-xs">{new Date(ev.date).toLocaleDateString('id-ID')}</td>
                  <td className="px-4 py-3">{ev.bidang ? <span className="text-[10px] font-semibold text-primary bg-primary-soft px-1.5 py-0.5 rounded">{ev.bidang.name}</span> : <span className="text-[10px] text-neutral-400">Umum</span>}</td>
                  <td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusBadge[ev.status]?.cls || ''}`}>{statusBadge[ev.status]?.label || ev.status}</span></td>
                  <td className="px-4 py-3">{ev.stats?.hadir ?? 0}</td>
                  <td className="px-4 py-3"><button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(ev.id); }} className="text-xs text-primary hover:text-primary-dark">Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EventFormModal isOpen={eventFormOpen} onClose={() => setEventFormOpen(false)} onSave={handleCreateEvent} />
    </div>
  );
}
