'use client';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

import { useMemo, useState } from 'react';
import { Wallet, Plus, Search, Loader2 } from 'lucide-react';

import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi, useMutate } from '@/lib/use-api';
import KeuanganFormModal from '@/components/internal/keuangan/KeuanganFormModal';
import KeuanganDetailModal from '@/components/internal/keuangan/KeuanganDetailModal';
import KeuanganRejectModal from '@/components/internal/keuangan/KeuanganRejectModal';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';

interface KeuanganEntry {
  id: string; title: string; description: string | null; amount: number;
  type: string; status: string; bidang: string | null; bidangId: string | null;
  submittedBy: string; approvedBy: string | null;
  proofUrl: string | null; rejectionNote: string | null;
  submittedAt: string; approvedAt: string | null;
}

function formatRupiah(n: number): string {
  return 'Rp ' + Math.abs(n).toLocaleString('id-ID');
}

const statusLabel: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Menunggu', cls: 'bg-yellow-100 text-yellow-700' },
  APPROVED: { label: 'Disetujui', cls: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'Ditolak', cls: 'bg-primary-soft text-primary' },
  SETTLED: { label: 'Selesai', cls: 'bg-blue-100 text-blue-700' },
};

export default function KeuanganPage() {
  const { user } = useAuth();
  const { isInti, isPengurusBidang } = useRole();
  const defaultBidangFilter = isPengurusBidang && user.bidang ? user.bidang : 'Semua';

  const { data, isLoading, refetch } = useApi<{ summary: { saldo: number; income: number; expense: number }; data: KeuanganEntry[] }>('/api/keuangan');
  const { mutate, isLoading: mutating } = useMutate();

  const entries = data?.data ?? [];
  const summary = data?.summary ?? { saldo: 0, income: 0, expense: 0 };

  const [search, setSearch] = useState('');
  const [filterTipe, setFilterTipe] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterBidang, setFilterBidang] = useState(defaultBidangFilter);
  const [formOpen, setFormOpen] = useState(false);
  const [detailEntry, setDetailEntry] = useState<KeuanganEntry | null>(null);
  const [rejectEntryId, setRejectEntryId] = useState<string | null>(null);
  const [deleteEntryId, setDeleteEntryId] = useState<string | null>(null);
  const { saveError, setSaveError } = useSaveError();

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      const matchSearch = !search || e.title.toLowerCase().includes(search.toLowerCase());
      const matchTipe = filterTipe === 'Semua' || e.type === filterTipe;
      const matchStatus = filterStatus === 'Semua' || e.status === filterStatus;
      const matchBidang = filterBidang === 'Semua' || e.bidang === filterBidang;
      return matchSearch && matchTipe && matchStatus && matchBidang;
    });
  }, [entries, search, filterTipe, filterStatus, filterBidang]);

  async function handleSave(dto: { title: string; description: string; amount: number; type: string; bidang: string; proker: string; proofUrl: string }) {
    setSaveError(null);
    try {
      await mutate('/api/keuangan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: dto.title, description: dto.description, amount: dto.amount, type: dto.type, bidangId: dto.bidang || null, proofUrl: dto.proofUrl || null }),
      });
      setFormOpen(false);
      refetch();
    } catch { setSaveError('Gagal menyimpan transaksi'); }
  }

  async function handleApprove(id: string) {
    setSaveError(null);
    try {
      await mutate(`/api/keuangan/${id}/approve`, { method: 'PUT' });
      setDetailEntry(null);
      refetch();
    } catch { setSaveError('Gagal approve transaksi'); }
  }

  async function handleRejectConfirm(note: string) {
    setSaveError(null);
    try {
      await mutate(`/api/keuangan/${rejectEntryId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionNote: note }),
      });
      setRejectEntryId(null);
      setDetailEntry(null);
      refetch();
    } catch { setSaveError('Gagal reject transaksi'); }
  }

  async function handleDelete(id: string) {
    setSaveError(null);
    try {
      await mutate(`/api/keuangan/${id}`, { method: 'DELETE' });
      setDetailEntry(null);
      setDeleteEntryId(null);
      refetch();
    } catch { setSaveError('Gagal menghapus transaksi'); }
  }

  if (isLoading) return <LoadingSpinner />;

  const bidangList = [...new Set(entries.map((e) => e.bidang).filter(Boolean))] as string[];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Wallet className="text-primary" size={28} />Keuangan</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola pemasukan dan pengeluaran Al-Fath {user.faculty.shortName}.</p>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Tambah Transaksi</button>
      </div>

      <ErrorAlert message={saveError} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Saldo</p><p className="text-2xl font-bold text-ink">{formatRupiah(summary.saldo)}</p><p className="text-xs text-neutral-500 mt-1">Pemasukan - Pengeluaran</p></div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Total Pemasukan</p><p className="text-2xl font-bold text-green-600">{formatRupiah(summary.income)}</p></div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100"><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-2">Total Pengeluaran</p><p className="text-2xl font-bold text-primary">{formatRupiah(summary.expense)}</p></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari transaksi..." className="w-full bg-cream-50 border border-cream-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary" /></div>
          <select value={filterTipe} onChange={(e) => setFilterTipe(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2">
            <option value="Semua">Semua Tipe</option><option value="INCOME">Pemasukan</option><option value="EXPENSE">Pengeluaran</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2">
            <option value="Semua">Semua Status</option><option value="PENDING">Menunggu</option><option value="APPROVED">Disetujui</option><option value="REJECTED">Ditolak</option>
          </select>
          <select value={filterBidang} onChange={(e) => setFilterBidang(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2">
            <option value="Semua">Semua Bidang</option>{bidangList.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50">
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Tanggal</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Judul</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Bidang</th>
              <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Tipe</th>
              <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-neutral-500">Jumlah</th>
              <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-neutral-500">Tidak ada transaksi.</td></tr>
              ) : filtered.map((e) => (
                <tr key={e.id} onClick={() => setDetailEntry(e)} className="border-b border-cream-100 hover:bg-cream-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3 text-neutral-600 text-xs">{new Date(e.submittedAt).toLocaleDateString('id-ID')}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{e.title}</td>
                  <td className="px-4 py-3 text-neutral-600">{e.bidang || '-'}</td>
                  <td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${e.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-primary-soft text-primary'}`}>{e.type === 'INCOME' ? 'Masuk' : 'Keluar'}</span></td>
                  <td className="px-4 py-3 text-right font-semibold text-ink">{formatRupiah(e.amount)}</td>
                  <td className="px-4 py-3 text-center"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusLabel[e.status]?.cls || ''}`}>{statusLabel[e.status]?.label || e.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <KeuanganFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave as any} />
      <KeuanganDetailModal isOpen={!!detailEntry} onClose={() => setDetailEntry(null)} entry={detailEntry as any}
        onApprove={isInti ? handleApprove : undefined} onReject={isInti ? (() => setRejectEntryId(detailEntry?.id ?? null)) as any : undefined}
        onUpdateStatus={isInti ? (async (id: string, s: string) => { await mutate(`/api/keuangan/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: s }) }); refetch(); }) : undefined}
        onDelete={isInti ? (() => setDeleteEntryId(detailEntry?.id ?? null)) as any : undefined} />
      <KeuanganRejectModal isOpen={!!rejectEntryId} onClose={() => setRejectEntryId(null)} onReject={handleRejectConfirm} />
      <ConfirmDeleteModal isOpen={!!deleteEntryId} onClose={() => setDeleteEntryId(null)} onConfirm={() => deleteEntryId && handleDelete(deleteEntryId)} title="Hapus Transaksi" message="Yakin ingin menghapus transaksi ini?" />
    </div>
  );
}
