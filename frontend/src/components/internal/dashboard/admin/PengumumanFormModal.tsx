'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PengumumanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { title: string; content: string }) => void;
  editData?: { title: string; content: string } | null;
}

export default function PengumumanFormModal({ isOpen, onClose, onSave, editData }: PengumumanFormModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (isOpen && editData) {
      setTitle(editData.title);
      setContent(editData.content);
    } else if (isOpen) {
      setTitle('');
      setContent('');
    }
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, editData]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isValid = title.trim().length >= 2;

  function handleSave() {
    if (!isValid) return;
    onSave({ title: title.trim(), content: content.trim() });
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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
                <h2 className="font-bold text-ink">{editData ? 'Edit Pengumuman' : 'Buat Pengumuman'}</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>
              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Judul <span className="text-primary">*</span></label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul pengumuman..."
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Isi</label>
                  <textarea rows={5} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Isi pengumuman..."
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>
              </div>
              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${isValid ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Kirim</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
