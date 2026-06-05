'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useApi } from '@/lib/use-api';

interface AssignBidangModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (bidang: string, kaderIds: string[]) => void;
}

export default function AssignBidangModal({ isOpen, onClose, onAssign }: AssignBidangModalProps) {
  const [selectedBidang, setSelectedBidang] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { data: bidangData } = useApi<any[]>('/api/bidang');
  const { data: kaderData } = useApi<any>('/api/kader?limit=50');
  const bidangList = (bidangData ?? []) as any[];
  const kaderList = ((kaderData as any)?.data ?? []) as any[];
  const availableKader = kaderList.filter((k: any) => k.jabatan === 'ANGGOTA' || k.status === 'PENDING');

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

  function toggleKader(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleAssign() {
    if (!selectedBidang || selectedIds.size === 0) return;
    onAssign(selectedBidang, [...selectedIds]);
    setSelectedIds(new Set());
    setSelectedBidang('');
    onClose();
  }

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose} className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
        role="dialog" aria-modal="true"
      >
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col pointer-events-auto">
          <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between flex-shrink-0">
            <h2 className="font-bold text-ink">Assign Kader ke Bidang</h2>
            <button type="button" onClick={onClose} aria-label="Tutup"
              className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </div>

          <div className="px-5 py-4 space-y-4 overflow-y-auto flex-1">
            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Pilih Bidang</label>
              <select value={selectedBidang} onChange={(e) => setSelectedBidang(e.target.value)}
                className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                <option value="">— Pilih bidang —</option>
                {bidangList.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Pilih Kader ({selectedIds.size} dipilih)
              </label>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {availableKader.map((k) => (
                  <label key={k.id}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors border ${
                      selectedIds.has(k.id)
                        ? 'bg-primary-soft border-primary/30'
                        : 'hover:bg-cream-50 border-transparent'
                    }`}>
                    <input type="checkbox" checked={selectedIds.has(k.id)}
                      onChange={() => toggleKader(k.id)} className="accent-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink">{k.name}</p>
                      <p className="text-xs text-neutral-500">
                        {k.bidang === '—' || !k.bidang ? '(Belum ada bidang)' : `Bidang ${k.bidang}`}
                        {k.status === 'PENDING' && ' · Pending'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 flex-shrink-0">
            <button type="button" onClick={onClose}
              className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">
              Batal
            </button>
            <button type="button" onClick={handleAssign}
              disabled={!selectedBidang || selectedIds.size === 0}
              className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${
                selectedBidang && selectedIds.size > 0 ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'
              }`}>
              Assign {selectedIds.size > 0 ? `${selectedIds.size} Kader` : ''}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
