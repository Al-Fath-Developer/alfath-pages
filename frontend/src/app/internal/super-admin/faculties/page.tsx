'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, FolderKanban } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useApi, useMutate } from '@/lib/use-api';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

export default function SuperAdminFacultiesPage() {
  const router = useRouter();
  const { data: facultiesRaw, isLoading, refetch } = useApi<any[]>('/api/super-admin/faculties');
  const faculties = facultiesRaw ?? [];
  const { mutate, isLoading: mutating } = useMutate();

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#c82b39');
  const [error, setError] = useState<string | null>(null);

  function openForm(item?: any) {
    if (item) { setEditItem(item); setName(item.name); setSlug(item.slug); setDescription(item.description || ''); setColor(item.primaryColor || '#c82b39'); }
    else { setEditItem(null); setName(''); setSlug(''); setDescription(''); setColor('#c82b39'); }
    setFormOpen(true);
  }

  async function handleSave() {
    setError(null);
    const body = { name, slug, description, primaryColor: color };
    try {
      if (editItem) {
        await mutate(`/api/super-admin/faculties/${editItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } else {
        await mutate('/api/super-admin/faculties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      }
      setFormOpen(false); refetch();
    } catch { setError('Gagal menyimpan fakultas'); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setError(null);
    try { await mutate(`/api/super-admin/faculties/${deleteId}`, { method: 'DELETE' }); setDeleteId(null); refetch(); }
    catch { setError('Gagal menghapus fakultas'); }
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><FolderKanban className="text-primary" size={28} /> Fakultas</h1><p className="text-sm text-neutral-500 mt-1">Kelola daftar fakultas.</p></div>
        <button type="button" onClick={() => openForm()} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Tambah Fakultas</button>
      </div>

      <ErrorAlert message={error} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {faculties.map((f: any) => (
          <div key={f.id} onClick={() => router.push(`/internal/super-admin/faculties/${f.id}`)} className="bg-white rounded-xl shadow-sm border border-cream-100 p-5 hover:border-primary/40 transition-all cursor-pointer group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: f.primaryColor || '#c82b39' }}>{f.name.charAt(0)}</div>
                <h3 className="font-bold text-ink group-hover:text-primary transition-colors">{f.name}</h3>
              </div>
            </div>
            <p className="text-xs text-neutral-500 mb-1">{f.slug}</p>
            <p className="text-xs text-neutral-400">{f.description || '-'}</p>
            <div className="mt-4 pt-3 border-t border-cream-100 flex gap-2">
              <button type="button" onClick={(e) => { e.stopPropagation(); openForm(f); }} className="text-xs font-semibold text-primary hover:text-primary-dark"><Pencil size={12} /> Edit</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setDeleteId(f.id); }} className="text-xs font-semibold text-primary/70 hover:text-primary"><Trash2 size={12} /> Hapus</button>
            </div>
          </div>
        ))}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(26,0,5,0.4)' }} onClick={() => setFormOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">{editItem ? 'Edit' : 'Tambah'} Fakultas</h2></div>
            <div className="px-5 py-5 space-y-4">
              <div><label className="block text-sm font-bold text-ink mb-1.5">Nama</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Slug</label><input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label><input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Warna</label><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-full h-10 bg-cream-50 border-2 border-cream-200 rounded-lg cursor-pointer" /></div>
            </div>
            <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
              <button type="button" onClick={handleSave} disabled={!name || !slug || mutating} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${name && slug && !mutating ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Hapus Fakultas" message="Apakah Anda yakin?" />
    </div>
  );
}
