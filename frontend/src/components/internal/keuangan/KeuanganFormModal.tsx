'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import type { KeuanganType } from '@/data/internal/keuangan-utils';
import { prokers } from '@/data/internal/proker-data';
import { getCurrentUser } from '@/data/internal/user-types';

interface KeuanganFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { title: string; description: string; amount: number; type: KeuanganType; bidang: string; proker: string; proofUrl: string }) => void;
}

export default function KeuanganFormModal({ isOpen, onClose, onSave }: KeuanganFormModalProps) {
  const user = getCurrentUser();
  const isInti = user.jabatan === 'KETUA' || user.jabatan === 'WAKIL_KETUA' || user.jabatan === 'SEKBEND';
  const isPengurusBidang = user.jabatan === 'KEPALA_BIDANG' || user.jabatan === 'WAKIL_KEPALA_BIDANG' || user.jabatan === 'SEKBEND_BIDANG';
  const isKader = !isInti && !isPengurusBidang;
  const defaultBidang = isPengurusBidang || isKader ? (user.bidang || '') : '';

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<KeuanganType>('EXPENSE');
  const [bidang, setBidang] = useState(defaultBidang);
  const [proker, setProker] = useState('');
  const [description, setDescription] = useState('');
  const [proofUrl, setProofUrl] = useState('');

  const filteredProkers = useMemo(() => {
    const filterBidang = isInti ? (bidang || null) : user.bidang;
    if (!filterBidang) return prokers;
    return prokers.filter((p) => p.bidang === filterBidang);
  }, [isInti, bidang, user.bidang]);

  useEffect(() => {
    if (isOpen) {
      setTitle(''); setAmount(''); setType('EXPENSE'); setBidang(defaultBidang); setProker('');
      setDescription(''); setProofUrl('');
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

  const isValid = title.trim().length >= 2 && !!amount && parseInt(amount) > 0;

  function handleSave() {
    if (!isValid) return;
    onSave({ title: title.trim(), description: description.trim(), amount: parseInt(amount), type, bidang: bidang || '-', proker: proker || '-', proofUrl: proofUrl.trim() });
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}
            className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true"
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink">Tambah Transaksi</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>

              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-2">Tipe</label>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setType('INCOME')}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-colors ${type === 'INCOME' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-cream-50 border-cream-200 text-neutral-500 hover:border-green-300'}`}>
                      Pemasukan
                    </button>
                    <button type="button" onClick={() => setType('EXPENSE')}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold border-2 transition-colors ${type === 'EXPENSE' ? 'bg-primary-soft border-primary text-primary' : 'bg-cream-50 border-cream-200 text-neutral-500 hover:border-primary/30'}`}>
                      Pengeluaran
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Judul <span className="text-primary">*</span></label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Misal: Konsumsi Kajian Rutin"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Jumlah (Rp) <span className="text-primary">*</span></label>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Bidang</label>
                  {isInti && !isPengurusBidang && !isKader ? (
                    <select value={bidang} onChange={(e) => setBidang(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                      <option value="">- Umum -</option>
                      <option value="Inti">Inti</option>
                      <option value="Syiar">Syiar</option>
                      <option value="Media">Media</option>
                      <option value="Kaderisasi">Kaderisasi</option>
                      <option value="Dana Usaha">Dana Usaha</option>
                    </select>
                  ) : (
                    <input type="text" value={user.bidang || '-'} disabled
                      className="w-full bg-cream-100 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm text-neutral-500 cursor-not-allowed" />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Proker</label>
                  <select value={proker} onChange={(e) => setProker(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                    <option value="">- Tidak terkait proker -</option>
                    {filteredProkers.map((p) => (
                      <option key={p.id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label>
                  <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detail transaksi (opsional)"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Bukti Pembayaran</label>
                  <input type="text" value={proofUrl} onChange={(e) => setProofUrl(e.target.value)} placeholder="Paste link Google Drive di sini"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  <p className="text-[10px] text-neutral-400 mt-1">Upload bukti ke Google Drive, lalu paste link di sini.</p>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${isValid ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
