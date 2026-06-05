'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/use-api';

interface EventFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { title: string; description: string; date: string; time: string; endTime: string; bidang: string; proker: string; enableQr: boolean }) => void;
}

export default function EventFormModal({ isOpen, onClose, onSave }: EventFormModalProps) {
  const { user } = useAuth();
  const { data: bidangData } = useApi<any[]>('/api/bidang');
  const bidangList = (bidangData ?? []) as any[];

  const isInti = user.jabatan === 'KETUA' || user.jabatan === 'WAKIL_KETUA' || user.jabatan === 'SEKBEND';
  const isPengurusBidang = user.jabatan === 'KEPALA_BIDANG' || user.jabatan === 'WAKIL_KEPALA_BIDANG' || user.jabatan === 'SEKBEND_BIDANG';
  const defaultBidang = isPengurusBidang ? (user.bidang || '') : '';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [timeHH, setTimeHH] = useState('');
  const [timeMM, setTimeMM] = useState('');
  const [endTimeHH, setEndTimeHH] = useState('');
  const [endTimeMM, setEndTimeMM] = useState('');
  const [bidang, setBidang] = useState(defaultBidang);
  const [proker, setProker] = useState('');
  const [enableQr, setEnableQr] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setTitle(''); setDescription(''); setDate(''); setTimeHH(''); setTimeMM(''); setEndTimeHH(''); setEndTimeMM('');
      setBidang(defaultBidang); setProker(''); setEnableQr(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, defaultBidang]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isValid = title.trim().length >= 2 && !!date && !!(timeHH || timeMM);

  function handleSave() {
    if (!isValid) return;
    const waktuMulai = `${timeHH.padStart(2, '0')}:${timeMM.padStart(2, '0')}`;
    const waktuSelesai = (endTimeHH || endTimeMM) ? `${endTimeHH.padStart(2, '0')}:${endTimeMM.padStart(2, '0')}` : '';
    onSave({ title: title.trim(), description: description.trim(), date, time: waktuMulai, endTime: waktuSelesai, bidang: bidang || '', proker: proker || '', enableQr });
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink">Buat Event Absensi</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>
              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Judul Event <span className="text-primary">*</span></label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Misal: Syuro Bulanan" className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label>
                  <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detail event (opsional)" className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Bidang</label>
                  <select value={bidang} onChange={(e) => setBidang(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                    <option value="">— Umum (Semua Bidang) —</option>
                    {bidangList.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Tanggal <span className="text-primary">*</span></label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Jam Mulai <span className="text-primary">*</span></label>
                    <div className="flex items-center gap-1">
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={timeHH} onChange={(e) => setTimeHH(e.target.value.slice(0, 2))} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                      <span className="text-sm font-bold text-neutral-400">:</span>
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={timeMM} onChange={(e) => setTimeMM(e.target.value.slice(0, 2))} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Jam Selesai</label>
                    <div className="flex items-center gap-1">
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={endTimeHH} onChange={(e) => setEndTimeHH(e.target.value.slice(0, 2))} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                      <span className="text-sm font-bold text-neutral-400">:</span>
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={endTimeMM} onChange={(e) => setEndTimeMM(e.target.value.slice(0, 2))} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                </div>
                <label className="flex items-center gap-3 p-3 bg-cream-50 rounded-lg cursor-pointer border border-cream-200 hover:border-primary/40 transition-colors">
                  <input type="checkbox" checked={enableQr} onChange={(e) => setEnableQr(e.target.checked)} className="w-4 h-4 accent-primary cursor-pointer" />
                  <div><p className="text-sm font-bold text-ink flex items-center gap-1.5"><QrCode size={14} className="text-primary" /> Aktifkan QR Absensi</p><p className="text-xs text-neutral-500 mt-0.5">QR akan ditampilkan saat event dimulai.</p></div>
                </label>
              </div>
              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid} className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${isValid ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Buat Event</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
