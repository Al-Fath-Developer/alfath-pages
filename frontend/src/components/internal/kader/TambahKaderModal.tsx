'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useApi } from '@/lib/use-api';
import { type KaderJabatan, type KaderStatus } from '@/data/internal/kader-types';

interface TambahKaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; nim: string; jurusan: string; noKontak: string; email: string; status: KaderStatus; jabatan: KaderJabatan; bidang: string }) => void;
}

const jurusanList = [
  'S1 Informatika', 'S1 Teknik Elektro', 'S1 Rekayasa Perangkat Lunak',
  'S1 Desain Komunikasi Visual', 'S1 Sistem Informasi', 'S1 Teknik Industri',
  'S1 Teknik Telekomunikasi',
];

const isIntiJabatan = (j: KaderJabatan) => j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND';

export default function TambahKaderModal({ isOpen, onClose, onSave }: TambahKaderModalProps) {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [jurusan, setJurusan] = useState('');
  const [noKontak, setNoKontak] = useState('');
  const [email, setEmail] = useState('');
  const [jabatan, setJabatan] = useState<KaderJabatan>('ANGGOTA');
  const [bidang, setBidang] = useState('');
  const { data: bidangData } = useApi<any[]>('/api/bidang');
  const bidangList = (bidangData ?? []) as any[];

  useEffect(() => {
    if (isOpen) {
      setName(''); setNim(''); setJurusan(''); setNoKontak('');
      setEmail(''); setJabatan('ANGGOTA'); setBidang('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isInti = isIntiJabatan(jabatan);
  const isValid = name.trim().length >= 2 && nim.trim().length >= 2 && (isInti || !!bidang);

  function handleSave() {
    if (!isValid) return;
    onSave({
      name: name.trim(), nim: nim.trim(), jurusan, noKontak,
      email, status: 'ACTIVE', jabatan,
      bidang: isInti ? '—' : bidang,
    });
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} onClick={onClose}
            className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true" />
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
                <h2 className="font-bold text-ink">Tambah Anggota Baru</h2>
                <button type="button" onClick={onClose} aria-label="Tutup"
                  className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>

              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Nama <span className="text-primary">*</span></label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">NIM <span className="text-primary">*</span></label>
                    <input type="text" value={nim} onChange={(e) => setNim(e.target.value)} placeholder="20xxxxx"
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">No Kontak</label>
                    <input type="text" value={noKontak} onChange={(e) => setNoKontak(e.target.value)} placeholder="0812xxxx"
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@ldk-alfath.id"
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>

                {/* Jabatan */}
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Jabatan</label>
                  <select value={jabatan} onChange={(e) => setJabatan(e.target.value as KaderJabatan)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                    <optgroup label="Inti">
                      <option value="KETUA">Ketua</option>
                      <option value="WAKIL_KETUA">Wakil Ketua</option>
                      <option value="SEKBEND">SekBend</option>
                    </optgroup>
                    <optgroup label="Pengurus Bidang">
                      <option value="KEPALA_BIDANG">Kepala Bidang</option>
                      <option value="WAKIL_KEPALA_BIDANG">Wakil Kepala Bidang</option>
                      <option value="SEKBEND_BIDANG">SekBend Bidang</option>
                    </optgroup>
                    <optgroup label="Anggota">
                      <option value="ANGGOTA">Anggota</option>
                    </optgroup>
                  </select>
                </div>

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
                  className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${
                    isValid ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'
                  }`}>Tambah</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
