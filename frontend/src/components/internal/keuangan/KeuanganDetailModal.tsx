'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Check, XCircle, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { type KeuanganEntry, type KeuanganStatus, formatRupiah, statusLabel } from '@/data/internal/keuangan-utils';
import { getCurrentUser } from '@/data/internal/user-types';
import { prokers } from '@/data/internal/proker-data';

interface KeuanganDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: KeuanganEntry | null;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onEdit?: (id: string, data: Partial<KeuanganEntry>) => void;
  onUpdateStatus?: (id: string, newStatus: KeuanganStatus) => void;
  onDelete?: (id: string) => void;
}

export default function KeuanganDetailModal({ isOpen, onClose, entry, onApprove, onReject, onEdit, onUpdateStatus, onDelete }: KeuanganDetailModalProps) {
  const user = getCurrentUser();
  const isInti = user.jabatan === 'KETUA' || user.jabatan === 'WAKIL_KETUA' || user.jabatan === 'SEKBEND';

  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { onClose(); setEditMode(false); } };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (entry && isOpen) {
      setEditMode(false);
      setEditTitle(entry.title);
      setEditAmount(String(entry.amount));
      setEditDesc(entry.description ?? '');
    }
  }, [entry, isOpen]);

  if (!entry) return null;

  function handleSaveEdit() {
    if (!editTitle.trim() || !editAmount || parseInt(editAmount) <= 0) return;
    onEdit?.(entry!.id, { title: editTitle.trim(), amount: parseInt(editAmount), description: editDesc.trim() });
    setEditMode(false);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => { onClose(); setEditMode(false); }}
            className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true"
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink flex items-center gap-2"><FileText size={16} className="text-primary" /> Detail Transaksi</h2>
                <button type="button" onClick={() => { onClose(); setEditMode(false); }} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>

              <div className="px-5 py-5 space-y-4">
                {editMode ? (
                  <>
                    <div>
                      <label className="block text-sm font-bold text-ink mb-1.5">Judul</label>
                      <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-bold text-ink mb-1.5">Jumlah (Rp)</label>
                        <input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)}
                          className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                      </div>
                      <div className="bg-cream-50 rounded-lg p-3 flex items-center">
                        <p className="text-sm text-ink"><span className="font-semibold">{entry.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}</span></p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label>
                      <textarea rows={2} value={editDesc} onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-ink">{entry.title}</h3>
                      <div className="flex items-center gap-2">
                        {isInti && (
                          <button type="button" onClick={() => setEditMode(true)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-primary rounded transition-colors" title="Edit transaksi"><Pencil size={14} /></button>
                        )}
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusLabel[entry.status].cls}`}>{statusLabel[entry.status].label}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Tipe</p>
                        <p className={`text-sm font-semibold ${entry.type === 'INCOME' ? 'text-green-600' : 'text-primary'}`}>{entry.type === 'INCOME' ? 'Pemasukan' : 'Pengeluaran'}</p>
                      </div>
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Jumlah</p>
                        <p className="text-sm font-bold text-ink">{formatRupiah(entry.amount)}</p>
                      </div>
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Bidang</p>
                        <p className="text-sm text-ink">{entry.bidang}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Proker</p>
                        <p className="text-sm text-ink">{entry.proker || '-'}</p>
                      </div>
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Diajukan Oleh</p>
                        <p className="text-sm text-ink">{entry.submittedBy}</p>
                      </div>
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Tanggal</p>
                        <p className="text-sm text-ink">{entry.submittedAt}</p>
                      </div>
                    </div>

                    {entry.description && (
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Deskripsi</p>
                        <p className="text-sm text-ink">{entry.description}</p>
                      </div>
                    )}

                    {entry.proofUrl && (
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">Bukti</p>
                        <a href={entry.proofUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Bukti di Google Drive</a>
                      </div>
                    )}

                    {entry.approvedBy && (
                      <div className="bg-cream-50 rounded-lg p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Disetujui Oleh</p>
                        <p className="text-sm text-ink">{entry.approvedBy} - {entry.approvedAt}</p>
                      </div>
                    )}

                    {entry.rejectionNote && (
                      <div className="bg-primary-soft rounded-lg p-3 border border-primary/20">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-0.5">Alasan Ditolak</p>
                        <p className="text-sm text-ink">{entry.rejectionNote}</p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Status update for APPROVED */}
              {isInti && entry.status === 'APPROVED' && onUpdateStatus && !editMode && (
                <div className="px-5 py-3 border-t border-cream-100 bg-cream-50">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Ubah Status</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onUpdateStatus(entry.id, 'PENDING')}
                      className="text-xs font-semibold text-yellow-700 hover:text-yellow-800 px-3 py-1.5 rounded-lg border border-yellow-300 hover:bg-yellow-50 transition-colors">Jadi Menunggu</button>
                    <button type="button" onClick={() => onUpdateStatus(entry.id, 'REJECTED')}
                      className="text-xs font-semibold text-primary hover:text-primary-dark px-3 py-1.5 rounded-lg border border-primary/30 hover:bg-primary-soft transition-colors">Jadi Ditolak</button>
                  </div>
                </div>
              )}

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                {editMode ? (
                  <>
                    <button type="button" onClick={() => setEditMode(false)} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                    <button type="button" onClick={handleSaveEdit} disabled={!editTitle.trim() || !editAmount}
                      className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${editTitle.trim() && editAmount ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
                  </>
                ) : (
                  <>
                    {isInti && entry.status === 'PENDING' && onApprove && onReject && (
                      <>
                        <button type="button" onClick={() => onReject(entry.id)} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-dark px-3 py-2 rounded-lg border border-primary/30 hover:bg-primary-soft transition-colors"><XCircle size={14} /> Tolak</button>
                        <button type="button" onClick={() => onApprove(entry.id)} className="inline-flex items-center gap-1 text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-3 py-2 rounded-lg transition-colors"><Check size={14} /> Setujui</button>
                      </>
                    )}
                    {isInti && onDelete && (
                      <button type="button" onClick={() => onDelete(entry.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-neutral-400 hover:text-primary px-3 py-2 rounded-lg transition-colors"><Trash2 size={14} /> Hapus</button>
                    )}
                    <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-3 py-2.5 rounded-lg transition-colors">Tutup</button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
