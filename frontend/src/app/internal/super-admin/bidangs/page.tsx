'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';

import { useApi, useMutate } from '@/lib/use-api';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

export default function SuperAdminBidangsPage() {
  const { data: bidangsRaw, isLoading, refetch } = useApi<any[]>('/api/super-admin/bidangs');
  const { data: facultiesRaw } = useApi<any[]>('/api/super-admin/faculties');
  const bidangs = bidangsRaw ?? [];
  const faculties = facultiesRaw ?? [];
  const { mutate, isLoading: mutating } = useMutate();

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [error, setError] = useState<string | null>(null);

  function openForm(item?: any) {
    if (item) { setEditItem(item); setName(item.name); setFacultyId(item.facultyId); }
    else { setEditItem(null); setName(''); setFacultyId(''); }
    setFormOpen(true);
  }

  async function handleSave() {
    setError(null);
    try {
      if (editItem) {
        await mutate(`/api/super-admin/bidangs/${editItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, facultyId }) });
      } else {
        await mutate('/api/super-admin/bidangs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, facultyId }) });
      }
      setFormOpen(false); refetch();
    } catch { setError('Gagal menyimpan bidang'); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setError(null);
    try { await mutate(`/api/super-admin/bidangs/${deleteId}`, { method: 'DELETE' }); setDeleteId(null); refetch(); }
    catch { setError('Gagal menghapus bidang'); }
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Shield className="text-primary" size={28} /> Bidang</h1><p className="text-sm text-neutral-500 mt-1">Kelola daftar bidang per fakultas.</p></div>
        <button type="button" onClick={() => openForm()} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Tambah Bidang</button>
      </div>

      <ErrorAlert message={error} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Fakultas</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Anggota</th><th className="px-4 py-3 w-20"></th></tr></thead>
            <tbody>
              {bidangs.map((b: any) => (
                <tr key={b.id} className="border-b border-cream-100 hover:bg-cream-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-ink">{b.name}</td>
                  <td className="px-4 py-3 text-neutral-600">{b.faculty?.name || '-'}</td>
                  <td className="px-4 py-3 text-neutral-600">{b._count?.kaderBidangs || 0}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-1.5"><button type="button" onClick={() => openForm(b)} className="text-neutral-400 hover:text-primary"><Pencil size={13} /></button><button type="button" onClick={() => setDeleteId(b.id)} className="text-neutral-400 hover:text-primary"><Trash2 size={13} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(26,0,5,0.4)' }} onClick={() => setFormOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">{editItem ? 'Edit' : 'Tambah'} Bidang</h2></div>
            <div className="px-5 py-5 space-y-4">
              <div><label className="block text-sm font-bold text-ink mb-1.5">Nama</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Fakultas</label><select value={facultyId} onChange={(e) => setFacultyId(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="">- Pilih Fakultas -</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div>
            </div>
            <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
              <button type="button" onClick={handleSave} disabled={!name || !facultyId || mutating} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${name && facultyId && !mutating ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Hapus Bidang" message="Apakah Anda yakin?" />
    </div>
  );
}
