'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useApi } from '@/lib/use-api';
import { type KaderJabatan, type KaderStatus } from '@/data/internal/kader-types';

interface KaderData {
  id: string;
  name: string;
  nim: string;
  jurusan: string;
  noKontak: string;
  email: string;
  bidang: string;
  jabatan: KaderJabatan;
  status: KaderStatus;
}

interface EditKaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  kader: KaderData | null;
  onSave: (id: string, data: Partial<KaderData>) => void;
}

const jabatanInti: Array<{ value: KaderJabatan; label: string }> = [
  { value: 'KETUA', label: 'Ketua' },
  { value: 'WAKIL_KETUA', label: 'Wakil Ketua' },
  { value: 'SEKBEND', label: 'SekBend' },
];

const jabatanPengurus: Array<{ value: KaderJabatan; label: string }> = [
  { value: 'KEPALA_BIDANG', label: 'Kepala Bidang' },
  { value: 'WAKIL_KEPALA_BIDANG', label: 'Wakil Kepala Bidang' },
  { value: 'SEKBEND_BIDANG', label: 'SekBend Bidang' },
];

const statusOptions: Array<{ value: KaderStatus; label: string }> = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'ALUMNI', label: 'Alumni' },
  { value: 'RESIGNED', label: 'Resigned' },
];

const jurusanList = [
  'S1 Informatika',
  'S1 Teknik Elektro',
  'S1 Rekayasa Perangkat Lunak',
  'S1 Desain Komunikasi Visual',
  'S1 Sistem Informasi',
  'S1 Teknik Industri',
  'S1 Teknik Telekomunikasi',
];

const isIntiJabatan = (j: KaderJabatan) =>
  j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND';

export default function EditKaderModal({ isOpen, onClose, kader, onSave }: EditKaderModalProps) {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [noKontak, setNoKontak] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<KaderStatus>('ACTIVE');
  const [jabatan, setJabatan] = useState<KaderJabatan>('ANGGOTA');
  const [bidang, setBidang] = useState('');
  const { data: bidangData } = useApi<any[]>('/api/bidang');
  const bidangList = (bidangData ?? []) as any[];

  useEffect(() => {
    if (kader) {
      setName(kader.name);
      setNim(kader.nim);
      setJurusan(kader.jurusan);
      setNoKontak(kader.noKontak);
      setEmail(kader.email);
      setStatus(kader.status);
      setJabatan(kader.jabatan);
      setBidang(kader.bidang === '—' ? '' : kader.bidang);
    }
  }, [kader]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isInti = isIntiJabatan(jabatan);
  const isValid = name.trim().length >= 2 && !!nim.trim();
  const needsBidang = !isInti && !!bidang;

  function handleSave() {
    if (!kader || !isValid) return;
    onSave(kader.id, {
      name: name.trim(),
      nim: nim.trim(),
      jurusan,
      noKontak,
      email,
      status,
      jabatan,
      bidang: isInti ? '—' : bidang,
    });
    onClose();
  }

  if (!kader) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            role="dialog" aria-modal="true"
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink">Edit Kader — {kader.name}</h2>
                <button type="button" onClick={onClose} aria-label="Tutup"
                  className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="px-5 py-5 space-y-4">
                {/* Nama */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Nama <span className="text-primary">*</span></label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                {/* NIM + Jurusan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">NIM <span className="text-primary">*</span></label>
                    <input type="text" value={nim} onChange={(e) => setNim(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Jurusan</label>
                    <select value={jurusan} onChange={(e) => setJurusan(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                      <option value="">— Pilih —</option>
                      {jurusanList.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                </div>

                {/* No Kontak + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">No Kontak</label>
                    <input type="text" value={noKontak} onChange={(e) => setNoKontak(e.target.value)}
                      placeholder="0812xxxx" className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as KaderStatus)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                    {statusOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>

                {/* Jabatan — grouped radio */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Jabatan</label>

                  <div className="space-y-3">
                    {/* INTI */}
                    <div className="bg-cream-50 rounded-lg p-3 border border-cream-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Inti</p>
                      <div className="flex gap-3 flex-wrap">
                        {jabatanInti.map((opt) => (
                          <label key={opt.value}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-colors border text-xs font-semibold ${
                              jabatan === opt.value ? 'bg-primary-soft border-primary/40 text-primary' : 'border-transparent hover:bg-white text-neutral-600'
                            }`}>
                            <input type="radio" name="jabatan" value={opt.value} checked={jabatan === opt.value}
                              onChange={() => setJabatan(opt.value)} className="accent-primary" />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pengurus Bidang */}
                    <div className="bg-cream-50 rounded-lg p-3 border border-cream-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Pengurus Bidang</p>
                      <div className="flex gap-3 flex-wrap mb-2">
                        {jabatanPengurus.map((opt) => (
                          <label key={opt.value}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-colors border text-xs font-semibold ${
                              jabatan === opt.value ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-transparent hover:bg-white text-neutral-600'
                            }`}>
                            <input type="radio" name="jabatan" value={opt.value} checked={jabatan === opt.value}
                              onChange={() => setJabatan(opt.value)} className="accent-blue-600" />
                            {opt.label}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Anggota */}
                    <div className="bg-cream-50 rounded-lg p-3 border border-cream-200">
                      <div className="flex items-center gap-2">
                        <label
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer transition-colors border text-xs font-semibold ${
                            jabatan === 'ANGGOTA' ? 'bg-neutral-100 border-neutral-300 text-neutral-700' : 'border-transparent hover:bg-white text-neutral-600'
                          }`}>
                          <input type="radio" name="jabatan" value="ANGGOTA" checked={jabatan === 'ANGGOTA'}
                            onChange={() => setJabatan('ANGGOTA')} className="accent-neutral-600" />
                          Anggota
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bidang (non-inti) */}
                {!isInti && (
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Bidang <span className="text-primary">*</span></label>
                    <select value={bidang} onChange={(e) => setBidang(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                      <option value="">— Pilih bidang —</option>
                      {bidangList.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button type="button" onClick={onClose}
                  className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">
                  Batal
                </button>
                <button type="button" onClick={handleSave}
                  disabled={!isValid || (!isInti && !bidang)}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${
                    isValid && (isInti || bidang) ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'
                  }`}>
                  Simpan
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
