'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface KeuanganRejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReject: (note: string) => void;
}

export default function KeuanganRejectModal({ isOpen, onClose, onReject }: KeuanganRejectModalProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (isOpen) {
      setNote('');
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

  function handleSubmit() {
    if (!note.trim()) return;
    onReject(note.trim());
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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
                <h2 className="font-bold text-ink flex items-center gap-2"><XCircle size={16} className="text-primary" /> Tolak Transaksi</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>
              <div className="px-5 py-5">
                <label className="block text-sm font-bold text-ink mb-1.5">Alasan Penolakan <span className="text-primary">*</span></label>
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tulis alasan penolakan..."
                  className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
              </div>
              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSubmit} disabled={!note.trim()}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${note.trim() ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Tolak</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
