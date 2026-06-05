'use client';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

import { useState, useEffect } from 'react';
import { FolderKanban, Users, X, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi, useMutate } from '@/lib/use-api';

interface BidangItem {
  id: string; name: string; facultyId: string;
  kepalaId: string | null; kepalaName: string | null;
  wakilId: string | null; wakilName: string | null;
  sekbendId: string | null; sekbendName: string | null;
  jumlahAnggota: number;
}

export default function BidangPage() {
  const { user, accessToken } = useAuth();
  const router = useRouter();
  const { isInti } = useRole();
  const { data, isLoading, refetch } = useApi<BidangItem[]>('/api/bidang');
  const { mutate, isLoading: mutating } = useMutate();

  const bidangs = data ?? [];
  const [showCreate, setShowCreate] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formKepala, setFormKepala] = useState('');
  const [formWakil, setFormWakil] = useState('');
  const [formSekbend, setFormSekbend] = useState('');
  const { saveError, setSaveError } = useSaveError();

  useEffect(() => { if (!isInti) router.replace('/internal/dashboard'); }, [isInti, router]);
  if (!isInti) return null;

  function resetForm() { setShowCreate(false); setEditId(null); setFormName(''); setFormKepala(''); setFormWakil(''); setFormSekbend(''); }

  async function handleCreate() {
    if (!formName.trim() || mutating) return;
    setSaveError(null);
    try {
      await mutate('/api/bidang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: formName.trim() }) });
      resetForm();
      refetch();
    } catch { setSaveError('Gagal membuat bidang'); }
  }

  async function handleSaveEdit() {
    if (!formName.trim() || !editId || mutating) return;
    setSaveError(null);
    try {
      await mutate(`/api/bidang/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: formName.trim() }) });
      resetForm();
      refetch();
    } catch { setSaveError('Gagal menyimpan bidang'); }
  }

  async function handleDelete(bidangId: string, bidangName: string) {
    if (!confirm(`Hapus bidang "${bidangName}"?`)) return;
    setSaveError(null);
    try {
      await mutate(`/api/bidang/${bidangId}`, { method: 'DELETE' });
      refetch();
    } catch { setSaveError('Gagal menghapus bidang'); }
  }

  function handleEdit(b: BidangItem) {
    setFormName(b.name);
    setFormKepala(b.kepalaId ?? '');
    setFormWakil(b.wakilId ?? '');
    setFormSekbend(b.sekbendId ?? '');
    setEditId(b.id);
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><FolderKanban className="text-primary" size={28} />Bidang</h1>
          <p className="text-sm text-neutral-500 mt-1">LDK ALFATH {user.faculty.shortName} · {bidangs.length} bidang</p>
        </div>
        <button type="button" onClick={() => { resetForm(); setShowCreate(true); }} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
          <span className="text-base leading-none">+</span> Bidang Baru
        </button>
      </div>

      <ErrorAlert message={saveError} />

      <AnimatePresence>
        {(showCreate || editId) && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={resetForm} className="fixed inset-0 bg-ink/40 z-40" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm pointer-events-auto">
                <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
                  <h2 className="font-bold text-ink">{editId ? 'Edit Bidang' : 'Bidang Baru'}</h2>
                  <button type="button" onClick={resetForm} className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg"><X size={16} /></button>
                </div>
                <div className="px-5 py-5 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Nama Bidang</label>
                    <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Misal: Syiar" className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
                  <button type="button" onClick={resetForm} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
                  <button type="button" onClick={editId ? handleSaveEdit : handleCreate} disabled={!formName.trim() || mutating} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${formName.trim() && !mutating ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>{editId ? 'Simpan' : 'Buat'}</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {bidangs.map((b) => (
          <div key={b.id} className="bg-white rounded-xl shadow-sm border border-cream-100 p-5 hover:border-primary/40 hover:shadow-sm transition-all">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-bold text-ink text-lg">{b.name}</h3>
              <span className="inline-flex items-center gap-1 text-xs text-neutral-500"><Users size={12} />{b.jumlahAnggota} anggota</span>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2"><span className="text-xs text-neutral-500 w-20">Kepala:</span><span className="text-sm font-semibold text-ink">{b.kepalaName ?? '—'}</span></div>
              <div className="flex items-center gap-2"><span className="text-xs text-neutral-500 w-20">Wakil:</span><span className="text-sm font-semibold text-ink">{b.wakilName ?? '—'}</span></div>
              <div className="flex items-center gap-2"><span className="text-xs text-neutral-500 w-20">SekBend:</span><span className="text-sm font-semibold text-ink">{b.sekbendName ?? '—'}</span></div>
            </div>
            <div className="mt-4 pt-4 border-t border-cream-100 flex gap-2">
              <button type="button" onClick={() => handleEdit(b)} className="text-xs font-semibold text-primary hover:text-primary-dark">Edit</button>
              <span className="text-xs text-neutral-300">·</span>
              <button type="button" onClick={() => handleDelete(b.id, b.name)} className="text-xs font-semibold text-primary hover:text-primary-dark">Hapus</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
