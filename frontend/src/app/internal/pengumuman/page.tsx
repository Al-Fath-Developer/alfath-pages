'use client';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

import { useMemo, useState, useEffect } from 'react';
import { Megaphone, Plus, Search, Pencil, Trash2, AlertCircle, Bell, CheckCircle2, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi, useMutate } from '@/lib/use-api';
import PengumumanFormModal from '@/components/internal/dashboard/admin/PengumumanFormModal';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';

interface PengumumanItem {
  id: string; title: string; excerpt: string; content: string;
  authorName: string; publishedAt: string | null;
  readCount: number; totalKader: number; isNew: boolean; isUnread: boolean;
}

type Tab = 'pengumuman' | 'tindakan';

export default function PengumumanPage() {
  const { user } = useAuth();
  const { isInti } = useRole();
  const canEdit = isInti || user.role === 'FACULTY_ADMIN';

  const { data: apiData, isLoading, refetch } = useApi<{ data: PengumumanItem[] }>('/api/pengumuman');
  const { data: keuData } = useApi<any>('/api/keuangan?status=PENDING&limit=1');
  const { data: kadData } = useApi<any>('/api/kader?status=PENDING&limit=1');
  const { data: mutData } = useApi<any>('/api/mutabaah/week');
  const { data: tlData } = useApi<any>('/api/dashboard/timeline');
  const { mutate, isLoading: mutating } = useMutate();

  const announcements = (apiData as any)?.data ?? [];

  const [tab, setTab] = useState<Tab>('pengumuman');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState<{ title: string; content: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { saveError, setSaveError } = useSaveError();

  const filtered = useMemo(() => {
    if (!search) return announcements;
    return announcements.filter((a: PengumumanItem) => a.title.toLowerCase().includes(search.toLowerCase()));
  }, [announcements, search]);

  async function handleSave(data: { title: string; content: string }) {
    setSaveError(null);
    try {
      if (editingId) {
        await mutate(`/api/pengumuman/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } else {
        await mutate('/api/pengumuman', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      }
      setEditingId(null);
      setEditData(null);
      setFormOpen(false);
      refetch();
    } catch {
      setSaveError('Gagal menyimpan pengumuman');
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    await mutate(`/api/pengumuman/${deleteId}`, { method: 'DELETE' });
    setDeleteId(null);
    refetch();
  }

  if (isLoading) return <LoadingSpinner />;

  const keuMeta = ((keuData as any)?.meta) ?? {};
  const pendingKeu = (keuMeta?.total) ?? 0;
  const kadMeta = ((kadData as any)?.meta) ?? {};
  const pendingKader = (kadMeta?.total) ?? 0;
  const mutabaahFilled = ((mutData as any)?.entry) != null;
  const timelineItems = (tlData ?? []) as any[];
  const pendingTasks = timelineItems.filter((t: any) => t.kind === 'task_own' && t.status !== 'DONE').length;

  const tindakanItems = isInti ? [
    ...(pendingKeu > 0 ? [{ categ: 'Keuangan', icon: AlertCircle, items: [{ text: `${pendingKeu} transaksi pending approval`, href: '/internal/keuangan', label: 'Lihat' }] }] : []),
    ...(pendingKader > 0 ? [{ categ: 'Verifikasi Kader', icon: AlertCircle, items: [{ text: `${pendingKader} kader pending verifikasi`, href: '/internal/kader?status=PENDING', label: 'Proses' }] }] : []),
    ...(pendingTasks > 0 ? [{ categ: 'Task', icon: AlertCircle, items: [{ text: `${pendingTasks} task menunggu approval`, href: '/internal/proker', label: 'Lihat' }] }] : []),
  ] : [
    ...(pendingTasks > 0 ? [{ categ: 'Tugas', icon: AlertCircle, items: [{ text: `${pendingTasks} task deadline terdekat`, href: '/internal/proker', label: 'Lihat Task' }] }] : []),
    ...(!mutabaahFilled ? [{ categ: 'Mutabaah', icon: AlertCircle, items: [{ text: 'Isi mutabaah pekan ini jika belum', href: '/internal/mutabaah', label: 'Isi Sekarang' }] }] : []),
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Megaphone className="text-primary" size={28} />Pengumuman</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola pengumuman dan tindakan.</p>
        </div>
        {canEdit && (
          <button type="button" onClick={() => { setEditingId(null); setEditData(null); setFormOpen(true); }} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Buat Pengumuman</button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-cream-100 flex gap-2">
          <button type="button" onClick={() => setTab('pengumuman')} className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${tab === 'pengumuman' ? 'bg-ink text-white' : 'bg-transparent text-neutral-600 hover:bg-cream-50'}`}>Pengumuman</button>
          <button type="button" onClick={() => setTab('tindakan')} className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${tab === 'tindakan' ? 'bg-ink text-white' : 'bg-transparent text-neutral-600 hover:bg-cream-50'}`}>Tindakan</button>
        </div>

        {tab === 'pengumuman' && (
          <div>
            <div className="px-5 py-3 border-b border-cream-100"><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pengumuman..." className="w-full bg-cream-50 border border-cream-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary" /></div></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-cream-100 bg-cream-50">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Judul</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Author</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Tanggal</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Dibaca</th>
                  <th className="px-4 py-3 w-20"></th>
                </tr></thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} className="px-4 py-12 text-center text-neutral-500">Tidak ada pengumuman.</td></tr>
                  ) : filtered.map((a: PengumumanItem) => (
                    <tr key={a.id} className="border-b border-cream-100 hover:bg-cream-50 transition-colors">
                      <td className="px-4 py-3"><p className="font-semibold text-ink">{a.title}</p><p className="text-xs text-neutral-500 line-clamp-2 mt-0.5">{a.excerpt || a.content}</p></td>
                      <td className="px-4 py-3 text-neutral-600">{a.authorName}{a.isNew && <span className="ml-2 text-[10px] font-bold text-primary">Baru</span>}</td>
                      <td className="px-4 py-3 text-neutral-600 text-xs">{a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('id-ID') : '-'}</td>
                      <td className="px-4 py-3 text-neutral-600 text-xs">{a.readCount}/{a.totalKader}</td>
                      <td className="px-4 py-3">{canEdit && (<div className="flex items-center gap-2"><button type="button" onClick={() => { setEditData({ title: a.title, content: a.content }); setEditingId(a.id); setFormOpen(true); }} className="text-neutral-400 hover:text-primary"><Pencil size={13} /></button><button type="button" onClick={() => setDeleteId(a.id)} className="text-neutral-400 hover:text-primary"><Trash2 size={13} /></button></div>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'tindakan' && (
          <div className="px-5 py-4 space-y-4">
            {tindakanItems.length === 0 ? (
              <div className="text-center py-4"><p className="text-sm font-bold text-ink mb-0.5">Semua Beres</p><p className="text-xs text-neutral-500">Tidak ada yang perlu ditindaklanjuti.</p></div>
            ) : tindakanItems.map((group) => (
              <div key={group.categ} className="bg-white border border-cream-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-cream-100 bg-cream-50 flex items-center gap-2"><Bell size={14} className="text-primary" /><h3 className="font-bold text-ink text-sm">{group.categ}</h3><span className="text-[10px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">{group.items.length}</span></div>
                <div className="divide-y divide-cream-100">{group.items.map((item, i) => (
                  <div key={i} className="px-5 py-3 flex items-center justify-between gap-3"><p className="text-sm text-ink">{item.text}</p><Link href={item.href} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors whitespace-nowrap">{item.label}</Link></div>
                ))}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ErrorAlert message={saveError} />

      <PengumumanFormModal isOpen={formOpen} onClose={() => { setFormOpen(false); setEditingId(null); setEditData(null); }} onSave={handleSave} editData={editData} />
      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Hapus Pengumuman" message="Yakin ingin menghapus pengumuman ini?" />
    </div>
  );
}
