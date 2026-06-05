'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Pencil, Trash2, FolderKanban, Shield, Target, Users, Search, LayoutGrid, List, X } from 'lucide-react';

import { useApi, useMutate } from '@/lib/use-api';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';

export default function FacultyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: faculty, isLoading: facLoading, refetch: refetchFac } = useApi<any>(`/api/super-admin/faculties/${id}`);
  const { data: allBidangs = [], isLoading: bidLoading } = useApi<any[]>('/api/super-admin/bidangs');
  const { data: allUsers = [] } = useApi<any[]>('/api/super-admin/users');
  const { data: prokersData } = useApi<any>('/api/proker');
  const { mutate, isLoading: mutating } = useMutate();

  const bidangs = (allBidangs ?? []).filter((b: any) => b.facultyId === id);
  const facultyUsers = (allUsers ?? []).filter((u: any) => u.roles?.[0]?.scopeId === id);
  const facultyProkers = (prokersData as any)?.data || [];

  const [tab, setTab] = useState<'overview' | 'bidang' | 'anggota' | 'proker'>('overview');
  const [searchAnggota, setSearchAnggota] = useState('');
  const [prokerView, setProkerView] = useState<'grid' | 'list'>('grid');
  const [prokerModalId, setProkerModalId] = useState<string | null>(null);
  const [bidangModalId, setBidangModalId] = useState<string | null>(null);

  // Bidang CRUD
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bidangName, setBidangName] = useState('');

  // Faculty edit
  const [editFacultyOpen, setEditFacultyOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editColor, setEditColor] = useState('');
  const [deleteFacultyId, setDeleteFacultyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isLoading = facLoading || bidLoading;

  function openEditFaculty() {
    setEditName(faculty?.name || ''); setEditSlug(faculty?.slug || ''); setEditColor(faculty?.primaryColor || '');
    setEditFacultyOpen(true);
  }

  async function handleSaveFaculty() {
    if (!editName || !editSlug) return;
    setError(null);
    try {
      await mutate(`/api/super-admin/faculties/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: editName, slug: editSlug, primaryColor: editColor }) });
      setEditFacultyOpen(false); refetchFac();
    } catch { setError('Gagal menyimpan fakultas'); }
  }

  function openForm(item?: any) {
    if (item) { setEditItem(item); setBidangName(item.name); } else { setEditItem(null); setBidangName(''); }
    setFormOpen(true);
  }

  async function handleSave() {
    if (!bidangName.trim()) return;
    setError(null);
    const body = { name: bidangName.trim(), facultyId: id };
    try {
      if (editItem) {
        await mutate(`/api/super-admin/bidangs/${editItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } else {
        await mutate('/api/super-admin/bidangs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      }
      setFormOpen(false); refetchFac();
    } catch { setError('Gagal menyimpan bidang'); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setError(null);
    try { await mutate(`/api/super-admin/bidangs/${deleteId}`, { method: 'DELETE' }); setDeleteId(null); refetchFac(); }
    catch { setError('Gagal menghapus bidang'); }
  }

  if (isLoading) return <LoadingSpinner />;
  if (!faculty) return <div className="p-8 text-center"><p className="text-ink font-bold">Fakultas tidak ditemukan.</p></div>;

  const filteredAnggota = searchAnggota ? facultyUsers.filter((u: any) => u.name.toLowerCase().includes(searchAnggota.toLowerCase())) : facultyUsers;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <button type="button" onClick={() => router.push('/internal/super-admin/faculties')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"><ArrowLeft size={14} />Kembali ke daftar Fakultas</button>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold" style={{ backgroundColor: faculty.primaryColor || '#c82b39' }}>{faculty.name?.charAt(0)}</div>
            <div>
              <h1 className="text-2xl font-bold text-ink">{faculty.name}</h1>
              <p className="text-sm text-neutral-500">{faculty.slug} - {faculty.description || 'Tidak ada deskripsi'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={openEditFaculty} className="text-xs font-semibold text-primary hover:text-primary-dark px-3 py-1.5 border border-cream-200 hover:border-primary rounded-lg"><Pencil size={12} /> Edit</button>
            <button type="button" onClick={() => setDeleteFacultyId(id)} className="text-xs font-semibold text-primary/70 hover:text-primary px-3 py-1.5 border border-cream-200 hover:border-primary rounded-lg"><Trash2 size={12} /> Hapus</button>
          </div>
        </div>
      </div>

      <ErrorAlert message={error} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-cream-100 flex gap-2">
          {(['overview', 'bidang', 'anggota', 'proker'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${tab === t ? 'bg-ink text-white' : 'bg-transparent text-neutral-600 hover:bg-cream-50'}`}>
              {t === 'overview' ? 'Overview' : t === 'bidang' ? 'Bidang' : t === 'anggota' ? 'Anggota' : 'Proker'}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="px-5 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-cream-50 rounded-xl p-5 text-center"><p className="text-2xl font-bold text-ink mb-1">{bidangs.length}</p><p className="text-xs text-neutral-500">Total Bidang</p></div>
            <div className="bg-cream-50 rounded-xl p-5 text-center"><p className="text-2xl font-bold text-ink mb-1">{facultyUsers.length}</p><p className="text-xs text-neutral-500">Total Anggota</p></div>
            <div className="bg-cream-50 rounded-xl p-5 text-center"><p className="text-2xl font-bold text-ink mb-1">{facultyProkers.length}</p><p className="text-xs text-neutral-500">Total Proker</p></div>
          </div>
        )}

        {tab === 'bidang' && (
          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-ink">Daftar Bidang</h3>
              <button type="button" onClick={() => openForm()} className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary-dark transition-colors"><Plus size={12} />Tambahkan</button>
            </div>
            {bidangs.length === 0 ? (
              <p className="text-sm text-neutral-500 text-center py-8">Belum ada bidang terdaftar di fakultas ini.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bidangs.map((b: any) => (
                  <div key={b.id} className="border border-cream-200 rounded-xl p-4 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => setBidangModalId(b.id)}>
                    <div className="flex items-center justify-between"><h4 className="font-bold text-ink">{b.name}</h4><span className="text-xs text-neutral-500">{b._count?.kaderBidangs || 0} anggota</span></div>
                    <div className="flex gap-2 mt-3"><button type="button" onClick={(e) => { e.stopPropagation(); openForm(b); }} className="text-xs text-primary hover:text-primary-dark">Edit</button><button type="button" onClick={(e) => { e.stopPropagation(); setDeleteId(b.id); }} className="text-xs text-primary/70 hover:text-primary">Hapus</button></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'anggota' && (
          <div className="px-5 py-5">
            <div className="flex items-center gap-3 mb-4"><div className="relative flex-1 max-w-xs"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={searchAnggota} onChange={(e) => setSearchAnggota(e.target.value)} placeholder="Cari..." className="w-full bg-cream-50 border border-cream-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary" /></div></div>
            {filteredAnggota.length === 0 ? <p className="text-sm text-neutral-500 text-center py-8">Tidak ada anggota.</p> : (
              <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Email</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Jabatan</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Status</th></tr></thead><tbody>{filteredAnggota.map((u: any) => (<tr key={u.id} className="border-b border-cream-100 hover:bg-cream-50"><td className="px-4 py-3 font-semibold text-ink">{u.name}</td><td className="px-4 py-3 text-neutral-600">{u.email}</td><td className="px-4 py-3 text-neutral-600">{u.jabatan}</td><td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status}</span></td></tr>))}</tbody></table></div>
            )}
          </div>
        )}

        {tab === 'proker' && (
          <div className="px-5 py-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-ink">Program Kerja</h3>
              <div className="flex gap-1 bg-cream-100 rounded-lg p-0.5"><button type="button" onClick={() => setProkerView('grid')} className={`p-1.5 rounded ${prokerView === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><LayoutGrid size={14} /></button><button type="button" onClick={() => setProkerView('list')} className={`p-1.5 rounded ${prokerView === 'list' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><List size={14} /></button></div>
            </div>
            {facultyProkers.length === 0 ? <p className="text-sm text-neutral-500 text-center py-8">Tidak ada proker.</p> : prokerView === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {facultyProkers.map((p: any) => (<div key={p.id} className="border border-cream-200 rounded-xl p-4 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => setProkerModalId(p.id)}><h4 className="font-bold text-ink text-sm">{p.title}</h4><p className="text-xs text-neutral-500 mt-1">{p.bidang} - {p.jenisKegiatan}</p></div>))}
              </div>
            ) : (
              <table className="w-full text-sm"><thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Proker</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Bidang</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Progress</th></tr></thead><tbody>{facultyProkers.map((p: any) => (<tr key={p.id} className="border-b border-cream-100 hover:bg-cream-50 cursor-pointer" onClick={() => setProkerModalId(p.id)}><td className="px-4 py-3 font-semibold text-ink text-sm">{p.title}</td><td className="px-4 py-3 text-neutral-600 text-xs">{p.bidang}</td><td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-20 h-1.5 bg-cream-100 rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${p.progress}%` }} /></div><span className="text-xs text-neutral-500">{p.progress}%</span></div></td></tr>))}</tbody></table>
            )}
          </div>
        )}
      </div>

      {/* Bidang Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(26,0,5,0.4)' }} onClick={() => setFormOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">{editItem ? 'Edit' : 'Tambah'} Bidang</h2></div>
            <div className="px-5 py-5 space-y-4"><div><label className="block text-sm font-bold text-ink mb-1.5">Nama Bidang</label><input type="text" value={bidangName} onChange={(e) => setBidangName(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div></div>
            <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setFormOpen(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
              <button type="button" onClick={handleSave} disabled={!bidangName.trim() || mutating} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${bidangName.trim() && !mutating ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Faculty Modal */}
      {editFacultyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(26,0,5,0.4)' }} onClick={() => setEditFacultyOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink">Edit Fakultas</h2></div>
            <div className="px-5 py-5 space-y-4">
              <div><label className="block text-sm font-bold text-ink mb-1.5">Nama</label><input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Slug</label><input type="text" value={editSlug} onChange={(e) => setEditSlug(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
              <div><label className="block text-sm font-bold text-ink mb-1.5">Warna</label><input type="color" value={editColor} onChange={(e) => setEditColor(e.target.value)} className="w-full h-10 bg-cream-50 border-2 border-cream-200 rounded-lg cursor-pointer" /></div>
            </div>
            <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setEditFacultyOpen(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
              <button type="button" onClick={handleSaveFaculty} disabled={!editName || !editSlug} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${editName && editSlug ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Proker Detail Modal */}
      {prokerModalId && (() => { const p = facultyProkers.find((x: any) => x.id === prokerModalId); if (!p) return null; return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(26,0,5,0.4)' }} onClick={() => setProkerModalId(null)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between"><h2 className="font-bold text-ink">{p.title}</h2><button type="button" onClick={() => setProkerModalId(null)} className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg"><X size={16} /></button></div>
            <div className="px-5 py-5 space-y-4">
              <div className="flex items-center gap-2 flex-wrap"><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-primary-soft text-primary">{p.bidang}</span><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cream-100 text-neutral-700">{p.jenisKegiatan || '-'}</span></div>
              <div className="grid grid-cols-3 gap-2 text-xs"><div className="bg-cream-50 rounded-lg p-3"><p className="text-neutral-500 mb-0.5">Mulai</p><p className="font-semibold text-ink">{p.startDate ? new Date(p.startDate).toLocaleDateString('id-ID') : '-'}</p></div><div className="bg-cream-50 rounded-lg p-3"><p className="text-neutral-500 mb-0.5">Selesai</p><p className="font-semibold text-ink">{p.endDate ? new Date(p.endDate).toLocaleDateString('id-ID') : '-'}</p></div><div className="bg-cream-50 rounded-lg p-3"><p className="text-neutral-500 mb-0.5">Dana</p><p className="font-semibold text-ink">{p.dana || '-'}</p></div></div>
              {p.description && <p className="text-sm text-neutral-600">{p.description}</p>}
              <div><p className="text-[10px] font-bold uppercase text-neutral-500 mb-1">Progress ({p.progress}%)</p><div className="h-2 bg-cream-100 rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${p.progress}%` }} /></div></div>
            </div>
          </div>
        </div>
      )})()}

      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Hapus Bidang" message="Apakah Anda yakin?" />
      <ConfirmDeleteModal isOpen={!!deleteFacultyId} onClose={() => setDeleteFacultyId(null)} onConfirm={async () => { await mutate(`/api/super-admin/faculties/${deleteFacultyId}`, { method: 'DELETE' }); router.push('/internal/super-admin/faculties'); }} title="Hapus Fakultas" message="Semua data terkait akan hilang." />
    </div>
  );
}
