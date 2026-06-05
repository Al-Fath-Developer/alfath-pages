'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useApi } from '@/lib/use-api';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  editUser: any | null;
  saving?: boolean;
}

export default function UserFormModal({ isOpen, onClose, onSave, editUser, saving }: UserFormModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('KADER');
  const [jabatan, setJabatan] = useState('ANGGOTA');
  const [facultyId, setFacultyId] = useState('');
  const [bidangId, setBidangId] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  const { data: facultiesRaw } = useApi<any[]>('/api/super-admin/faculties');
  const { data: bidangsRaw } = useApi<any[]>('/api/super-admin/bidangs');
  const faculties = facultiesRaw ?? [];
  const bidangs = bidangsRaw ?? [];

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    if (editUser) {
      setName(editUser.name || ''); setEmail(editUser.email || ''); setPassword('');
      setRole(editUser.roles?.[0]?.role || 'KADER'); setJabatan(editUser.jabatan || 'ANGGOTA');
      setFacultyId(editUser.roles?.[0]?.scopeId || ''); setBidangId(editUser.kaderBidang?.[0]?.bidang?.id || '');
      setStatus(editUser.status || 'ACTIVE');
    } else {
      setName(''); setEmail(''); setPassword(''); setRole('KADER'); setJabatan('ANGGOTA');
      setFacultyId(''); setBidangId(''); setStatus('ACTIVE');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, editUser]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isValid = name.trim().length >= 2 && email.trim().length >= 5 && (!editUser || password.length >= 6 || password === '');

  function handleSave() {
    if (!isValid || saving) return;
    const data: any = { name: name.trim(), email: email.trim(), role, jabatan, status };
    if (password) data.password = password;
    if (role !== 'SUPER_ADMIN') data.facultyId = facultyId || undefined;
    if (jabatan !== 'KETUA' && jabatan !== 'WAKIL_KETUA' && jabatan !== 'SEKBEND') data.bidangId = bidangId || undefined;
    onSave(data);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="fixed inset-0 bg-ink/40 z-40" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink">{editUser ? 'Edit User' : 'Tambah User'}</h2>
                <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg"><X size={16} /></button>
              </div>
              <div className="px-5 py-5 space-y-4">
                <div><label className="block text-sm font-bold text-ink mb-1.5">Nama <span className="text-primary">*</span></label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
                <div><label className="block text-sm font-bold text-ink mb-1.5">Email <span className="text-primary">*</span></label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
                <div><label className="block text-sm font-bold text-ink mb-1.5">Password {!editUser && <span className="text-primary">*</span>}</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={editUser ? 'Kosongkan jika tidak ingin mengubah' : ''} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Role</label><select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="SUPER_ADMIN">SUPER_ADMIN</option><option value="FACULTY_ADMIN">FACULTY_ADMIN</option><option value="MENTOR">MENTOR</option><option value="KADER">KADER</option></select></div>
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Jabatan</label><select value={jabatan} onChange={(e) => setJabatan(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="KETUA">KETUA</option><option value="WAKIL_KETUA">WAKIL KETUA</option><option value="SEKBEND">SEKBEND</option><option value="KEPALA_BIDANG">KEPALA BIDANG</option><option value="WAKIL_KEPALA_BIDANG">WAKIL KEPALA BIDANG</option><option value="SEKBEND_BIDANG">SEKBEND BIDANG</option><option value="ANGGOTA">ANGGOTA</option></select></div>
                </div>
                {role !== 'SUPER_ADMIN' && (
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Fakultas</label><select value={facultyId} onChange={(e) => { setFacultyId(e.target.value); setBidangId(''); }} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="">- Pilih Fakultas -</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></div>
                )}
                {bidangId !== undefined && jabatan !== 'KETUA' && jabatan !== 'WAKIL_KETUA' && jabatan !== 'SEKBEND' && (
                  <div><label className="block text-sm font-bold text-ink mb-1.5">Bidang</label><select value={bidangId} onChange={(e) => setBidangId(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="">- Pilih Bidang -</option>{bidangs.filter((b: any) => !facultyId || b.facultyId === facultyId).map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
                )}
                <div><label className="block text-sm font-bold text-ink mb-1.5">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"><option value="ACTIVE">ACTIVE</option><option value="PENDING">PENDING</option><option value="INACTIVE">INACTIVE</option></select></div>
              </div>
              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid || saving} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg ${isValid && !saving ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
