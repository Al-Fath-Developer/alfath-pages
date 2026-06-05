'use client';
import JabatanBadge from '@/components/badges/JabatanBadge';
import StatusBadge from '@/components/badges/StatusBadge';
import { useSaveError } from '@/hooks/useSaveError';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

import { useMemo, useState, useEffect } from 'react';
import { Users, Search, ChevronDown, Upload, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import EditKaderModal from '@/components/internal/kader/EditKaderModal';
import AssignBidangModal from '@/components/internal/kader/AssignBidangModal';
import CsvImportModal from '@/components/internal/kader/CsvImportModal';
import TambahKaderModal from '@/components/internal/kader/TambahKaderModal';
import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi, useMutate } from '@/lib/use-api';

interface KaderItem {
  id: string; name: string; email: string; nim: string; jurusan: string;
  noKontak: string; bidang: string; bidangId: string | null;
  jabatan: string; level: string; status: string;
  keaktifan: number; angkatan: number;
}

const statusBadge: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-700' },
  PENDING: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700' },
  INACTIVE: { label: 'Inactive', cls: 'bg-neutral-100 text-neutral-700' },
  ALUMNI: { label: 'Alumni', cls: 'bg-blue-100 text-blue-700' },
  RESIGNED: { label: 'Resigned', cls: 'bg-primary-soft text-primary' },
};

const jabatanBadge: Record<string, string> = {
  KETUA: 'bg-primary-soft text-primary', WAKIL_KETUA: 'bg-primary-soft text-primary', SEKBEND: 'bg-primary-soft text-primary',
  KEPALA_BIDANG: 'bg-blue-100 text-blue-700', WAKIL_KEPALA_BIDANG: 'bg-blue-100 text-blue-700', SEKBEND_BIDANG: 'bg-blue-100 text-blue-700',
  ANGGOTA: 'bg-neutral-100 text-neutral-700',
};

function getJabatanShort(j: string): string {
  const map: Record<string, string> = { KETUA: 'Ketua', WAKIL_KETUA: 'Wakil', SEKBEND: 'SekBend', KEPALA_BIDANG: 'Ka. Bid', WAKIL_KEPALA_BIDANG: 'Waka. Bid', SEKBEND_BIDANG: 'SekBend Bid', ANGGOTA: 'Anggota' };
  return map[j] || j;
}

export default function KaderPage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isInti } = useRole();

  const [search, setSearch] = useState('');
  const [filterBidang, setFilterBidang] = useState(searchParams.get('bidang') || '');
  const [filterJabatan, setFilterJabatan] = useState('');
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '');
  const [sortKey, setSortKey] = useState<'name' | 'keaktifan'>('name');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [tambahModalOpen, setTambahModalOpen] = useState(false);
  const [selectedKader, setSelectedKader] = useState<any>(null);
  const { saveError, setSaveError } = useSaveError();

  const queryParams = new URLSearchParams();
  if (search) queryParams.set('search', search);
  if (filterBidang) queryParams.set('bidang', filterBidang);
  if (filterJabatan) queryParams.set('jabatan', filterJabatan);
  if (filterStatus) queryParams.set('status', filterStatus);
  queryParams.set('sort', sortKey);
  queryParams.set('limit', '50');
  const queryString = queryParams.toString();

  const { data, isLoading: loading, refetch } = useApi<{ data: KaderItem[]; meta: any }>(
    `/api/kader${queryString ? '?' + queryString : ''}`,
  );
  const { mutate, isLoading: mutating } = useMutate();

  useEffect(() => { if (!isInti) router.replace('/internal/dashboard'); }, [isInti, router]);
  if (!isInti) return null;

  const list = (data as any)?.data ?? [];
  const meta = (data as any)?.meta ?? { total: 0 };

  async function handleSave(id: string, dto: any) {
    setSaveError(null);
    try {
      await mutate(`/api/kader/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dto) });
      refetch();
    } catch { setSaveError('Gagal menyimpan kader'); }
  }

  async function handleTambah(dto: any) {
    setSaveError(null);
    try {
      await mutate('/api/kader', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dto) });
      refetch();
    } catch { setSaveError('Gagal menambah kader'); }
  }

  async function handleCsvImport(rows: Array<{ nim: string; bidang: string; jabatan: string }>) {
    setSaveError(null);
    const data = rows.map((r) => ({
      name: r.nim,
      email: `${r.nim}@student.edu`,
      nim: r.nim,
      jabatan: r.jabatan || 'ANGGOTA',
    }));
    try {
      await mutate('/api/kader/import-csv', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) });
      refetch();
    } catch { setSaveError('Gagal import CSV'); }
  }

  async function handleAssignBidang(bidang: string, kaderIds: string[]) {
    setSaveError(null);
    try {
      await mutate('/api/kader/assign-bidang', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userIds: kaderIds, bidangId: bidang }) });
      refetch();
    } catch { setSaveError('Gagal assign bidang'); }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Users className="text-primary" size={28} />Semua Anggota</h1>
          <p className="text-sm text-neutral-500 mt-1">LDK ALFATH {user.faculty.shortName} · {meta.total} anggota</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button type="button" onClick={() => setAssignModalOpen(true)} className="inline-flex items-center gap-1.5 bg-ink text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-charcoal"><Users size={14} /> Assign Bidang</button>
          <button type="button" onClick={() => setCsvModalOpen(true)} className="inline-flex items-center gap-1.5 border border-cream-200 font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-cream-50 text-ink"><Upload size={14} /> Import CSV</button>
          <button type="button" onClick={() => setTambahModalOpen(true)} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark"><span className="text-base leading-none">+</span> Anggota Baru</button>
        </div>
      </div>

      <ErrorAlert message={saveError} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau NIM..." className="w-full bg-cream-50 border border-cream-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary" /></div>
          <select value={filterJabatan} onChange={(e) => setFilterJabatan(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-primary">
            <option value="">Semua Jabatan</option>
            <option value="KETUA">Ketua</option><option value="WAKIL_KETUA">Wakil</option><option value="SEKBEND">SekBend</option><option value="KEPALA_BIDANG">Ka. Bid</option><option value="WAKIL_KEPALA_BIDANG">Waka. Bid</option><option value="SEKBEND_BIDANG">SekBend Bid</option><option value="ANGGOTA">Anggota</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-primary">
            <option value="">Semua Status</option>
            <option value="ACTIVE">Active</option><option value="PENDING">Pending</option><option value="INACTIVE">Inactive</option><option value="ALUMNI">Alumni</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50">
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500"><button type="button" onClick={() => setSortKey(sortKey === 'name' ? 'keaktifan' : 'name')} className="flex items-center gap-1 hover:text-ink whitespace-nowrap">Nama {sortKey === 'name' && <ChevronDown size={12} />}</button></th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">NIM</th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">Jurusan</th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">Bidang</th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">Jabatan</th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">Status</th>
              <th className="px-3 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500"><button type="button" onClick={() => setSortKey(sortKey === 'keaktifan' ? 'name' : 'keaktifan')} className="flex items-center gap-1 hover:text-ink whitespace-nowrap">Keaktifan {sortKey === 'keaktifan' && <ChevronDown size={12} />}</button></th>
              <th className="px-3 py-3 w-12"></th>
            </tr></thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-neutral-500">Tidak ada anggota.</td></tr>
              ) : list.map((k: KaderItem) => (
                <tr key={k.id} onClick={() => router.push(`/internal/kader/${k.id}`)} className="border-b border-cream-100 hover:bg-cream-50 transition-colors cursor-pointer">
                  <td className="px-3 py-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-cream-100 flex items-center justify-center text-[11px] font-bold text-neutral-600">{k.name.charAt(0)}</div><span className="font-semibold text-ink text-xs">{k.name}</span></div></td>
                  <td className="px-3 py-3 text-neutral-600 text-xs">{k.nim}</td>
                  <td className="px-3 py-3 text-neutral-600 text-xs">{k.jurusan}</td>
                  <td className="px-3 py-3 text-neutral-600 text-xs">{k.bidang}</td>
                  <td className="px-3 py-3"><span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full whitespace-nowrap ${jabatanBadge[k.jabatan] || ''}`}>{getJabatanShort(k.jabatan)}</span></td>
                  <td className="px-3 py-3"><span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full whitespace-nowrap ${statusBadge[k.status]?.cls || ''}`}>{statusBadge[k.status]?.label}</span></td>
                  <td className="px-3 py-3"><div className="flex items-center gap-1.5"><div className="w-10 h-1.5 bg-cream-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${k.keaktifan >= 85 ? 'bg-green-500' : k.keaktifan >= 70 ? 'bg-blue-500' : k.keaktifan >= 50 ? 'bg-yellow-500' : 'bg-primary'}`} style={{ width: `${Math.max(k.keaktifan, 2)}%` }} /></div><span className="text-[10px] font-semibold text-neutral-600">{k.keaktifan}</span></div></td>
                  <td className="px-3 py-3"><button type="button" onClick={(e) => { e.stopPropagation(); setSelectedKader(k); setEditModalOpen(true); }} className="text-xs font-semibold text-primary hover:text-primary-dark whitespace-nowrap">Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EditKaderModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} kader={selectedKader} onSave={handleSave} />
      <AssignBidangModal isOpen={assignModalOpen} onClose={() => setAssignModalOpen(false)} onAssign={handleAssignBidang} />
      <CsvImportModal isOpen={csvModalOpen} onClose={() => setCsvModalOpen(false)} onImport={handleCsvImport} />
      <TambahKaderModal isOpen={tambahModalOpen} onClose={() => setTambahModalOpen(false)} onSave={handleTambah} />
    </div>
  );
}
