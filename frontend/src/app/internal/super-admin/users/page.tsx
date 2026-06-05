'use client';

import { useMemo, useState } from 'react';
import { Users, Search, Plus, Pencil, Trash2 } from 'lucide-react';

import { useApi, useMutate } from '@/lib/use-api';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ErrorAlert from '@/components/shared/ErrorAlert';
import UserFormModal from './UserFormModal';

interface SuperAdminUser {
  id: string; name: string; email: string; jabatan: string; status: string;
  roles: Array<{ role: string; scopeType: string; scopeId: string | null }>;
  kaderBidang: Array<{ bidang: { id: string; name: string; faculty: { id: string; name: string } } }>;
}

export default function SuperAdminUsersPage() {
  const { data: usersRaw, isLoading, refetch } = useApi<SuperAdminUser[]>('/api/super-admin/users');
  const { data: facultiesRaw } = useApi<any[]>('/api/super-admin/faculties');
  const users = usersRaw ?? [];
  const faculties = facultiesRaw ?? [];
  const { mutate, isLoading: mutating } = useMutate();

  const [search, setSearch] = useState('');
  const [filterFaculty, setFilterFaculty] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<SuperAdminUser | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = users;
    if (search) result = result.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));
    if (filterFaculty !== 'all') result = result.filter((u) => u.roles?.[0]?.scopeId === filterFaculty);
    return result;
  }, [users, search, filterFaculty]);

  async function handleSave(data: any) {
    setError(null);
    try {
      if (editUser) {
        await mutate(`/api/super-admin/users/${editUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      } else {
        await mutate('/api/super-admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      }
      setFormOpen(false); setEditUser(null); refetch();
    } catch { setError('Gagal menyimpan pengguna'); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setError(null);
    try { await mutate(`/api/super-admin/users/${deleteId}`, { method: 'DELETE' }); setDeleteId(null); refetch(); }
    catch { setError('Gagal menghapus pengguna'); }
  }

  function getRoleLabel(u: SuperAdminUser) {
    const r = u.roles?.[0]?.role;
    if (r === 'SUPER_ADMIN') return 'Super Admin';
    if (r === 'FACULTY_ADMIN') return 'Faculty Admin';
    if (r === 'MENTOR') return 'Mentor';
    return 'Kader';
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2"><Users className="text-primary" size={28} /> Semua Pengguna</h1><p className="text-sm text-neutral-500 mt-1">Kelola pengguna lintas fakultas.</p></div>
        <button type="button" onClick={() => { setEditUser(null); setFormOpen(true); }} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Tambah Pengguna</button>
      </div>

      <ErrorAlert message={error} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari..." className="w-full bg-cream-50 border border-cream-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary" /></div>
          <select value={filterFaculty} onChange={(e) => setFilterFaculty(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-3 py-2"><option value="all">Semua Fakultas</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Nama</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Email</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Role</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Jabatan</th><th className="px-4 py-3 text-left text-xs font-bold uppercase text-neutral-500">Status</th><th className="px-4 py-3 w-20"></th></tr></thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className="border-b border-cream-100 hover:bg-cream-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-ink">{u.name}</td>
                  <td className="px-4 py-3 text-neutral-600">{u.email}</td>
                  <td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${u.roles?.[0]?.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700' : u.roles?.[0]?.role === 'FACULTY_ADMIN' ? 'bg-blue-100 text-blue-700' : 'bg-neutral-100 text-neutral-700'}`}>{getRoleLabel(u)}</span></td>
                  <td className="px-4 py-3 text-neutral-600 text-xs">{u.jabatan}</td>
                  <td className="px-4 py-3"><span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status}</span></td>
                  <td className="px-4 py-3"><div className="flex items-center gap-1.5"><button type="button" onClick={() => { setEditUser(u); setFormOpen(true); }} className="text-neutral-400 hover:text-primary"><Pencil size={13} /></button><button type="button" onClick={() => setDeleteId(u.id)} className="text-neutral-400 hover:text-primary"><Trash2 size={13} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <UserFormModal isOpen={formOpen} onClose={() => { setFormOpen(false); setEditUser(null); }} onSave={handleSave} editUser={editUser} saving={mutating} />
      <ConfirmDeleteModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Hapus Pengguna" message="Apakah Anda yakin?" />
    </div>
  );
}
