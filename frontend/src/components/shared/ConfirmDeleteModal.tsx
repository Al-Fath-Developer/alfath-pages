'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import { useEffect } from 'react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, title, message }: ConfirmDeleteModalProps) {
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
                <h2 className="font-bold text-ink flex items-center gap-2"><Trash2 size={16} className="text-primary" /> {title || 'Hapus'}</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>
              <div className="px-5 py-5">
                <p className="text-sm text-neutral-600">{message || 'Apakah Anda yakin ingin menghapus data ini?'}</p>
              </div>
              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={onConfirm} className="bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">Hapus</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
