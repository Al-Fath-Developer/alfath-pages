'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Pencil, Trash2, Plus } from 'lucide-react';
import { useEffect } from 'react';

import ProkerDetailSection from '@/components/internal/proker/ProkerDetailSection';
import {useAuth} from '@/lib/auth-context';
import { myTasks, type ProkerDetail } from '@/data/internal/proker-data';
import { type TaskStatus } from '@/data/internal/task-types';

interface ProkerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  proker: ProkerDetail | null;
  onEdit: (proker: ProkerDetail) => void;
  onDelete: (proker: ProkerDetail) => void;
  onAddTask: () => void;
}

export default function ProkerDetailModal({ isOpen, onClose, proker, onEdit, onDelete, onAddTask }: ProkerDetailModalProps) {
  const {user} = useAuth();
  const isInti = user.role === 'FACULTY_ADMIN' && (user.jabatan === 'KETUA' || user.jabatan === 'WAKIL_KETUA' || user.jabatan === 'SEKBEND');
  const isKepalaBidang = user.jabatan === 'KEPALA_BIDANG';
  const canEdit = isInti || (isKepalaBidang && proker?.bidang === user.bidang);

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

  if (!proker) return null;

  const prokerTasks = myTasks.filter((t) => t.prokerTitle === proker.title || t.prokerTitle.startsWith(proker.title));

  const statusBadge: Record<TaskStatus, { label: string; cls: string }> = {
    TODO: { label: 'TODO', cls: 'bg-neutral-100 text-neutral-700' },
    IN_PROGRESS: { label: 'IN PROGRESS', cls: 'bg-blue-100 text-blue-700' },
    DONE: { label: 'DONE', cls: 'bg-green-100 text-green-700' },
    REJECTED: { label: 'REJECTED', cls: 'bg-primary-soft text-primary' },
  };

  const jenisBadge: Record<string, string> = {
    'Pembinaan Anggota / Internal': 'bg-blue-100 text-blue-700',
    'Kegiatan Kolaborasi': 'bg-purple-100 text-purple-700',
    'Pengabdian Masyarakat / Eksternal': 'bg-green-100 text-green-700',
  };

  function shortJenis(jenis: string): string {
    if (jenis.includes('Pembinaan')) return 'Pembinaan';
    if (jenis.includes('Kolaborasi')) return 'Kolaborasi';
    if (jenis.includes('Pengabdian')) return 'Pengabdian';
    return jenis;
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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink text-lg">{proker.title}</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>

              <div className="px-5 py-2 border-b border-cream-100 flex items-center gap-2 flex-wrap">
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-cream-100 text-neutral-700">{proker.bidang}</span>
                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${jenisBadge[proker.jenisKegiatan] || 'bg-cream-100 text-neutral-700'}`}>{shortJenis(proker.jenisKegiatan)}</span>
                <span className="text-xs text-neutral-500">{proker.startDate} - {proker.endDate} / {proker.dana}</span>
                {proker.pic && <span className="text-xs text-neutral-500">- PIC: {proker.pic}</span>}
              </div>

              <div className="px-5 py-5 space-y-5">
                <ProkerDetailSection proker={proker} />

                {/* Tasks */}
                <div className="border-t border-cream-100 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Task ({prokerTasks.length})</h3>
                    <button type="button" onClick={onAddTask}
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-primary text-white hover:bg-primary-dark transition-colors">
                      <Plus size={11} /> Tambah Task
                    </button>
                  </div>
                  {prokerTasks.length === 0 ? (
                    <p className="text-xs text-neutral-400 text-center py-4">Belum ada task di proker ini.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {prokerTasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded bg-cream-50 text-xs border border-cream-100">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${task.status === 'DONE' ? 'bg-green-500' : task.status === 'IN_PROGRESS' ? 'bg-blue-500' : task.status === 'REJECTED' ? 'bg-primary' : 'bg-neutral-400'}`} />
                            <span className="truncate">{task.title}</span>
                            <span className="text-neutral-400">{task.assignedTo}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${statusBadge[task.status].cls}`}>{statusBadge[task.status].label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                {canEdit && (
                  <>
                    <button type="button" onClick={() => onEdit(proker)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-ink hover:text-primary px-3 py-2 rounded-lg border border-cream-200 hover:border-primary transition-colors"><Pencil size={13} /> Edit</button>
                    <button type="button" onClick={() => onDelete(proker)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-neutral-400 hover:text-primary px-3 py-2 rounded-lg transition-colors"><Trash2 size={13} /> Hapus</button>
                  </>
                )}
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Tutup</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
