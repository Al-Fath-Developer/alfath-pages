'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { prokers } from '@/data/internal/proker-data';
import { kaderList } from '@/data/internal/kader-types';
import { getCurrentUser } from '@/data/internal/user-types';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: { prokerId: string; title: string; description: string; deadline: string; assignedTo?: string; status: string }) => void;
}

interface FormState {
  title: string;
  description: string;
  prokerId: string;
  deadline: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  assignToKaderId: string;
}

const initialState: FormState = {
  title: '',
  description: '',
  prokerId: '',
  deadline: '',
  status: 'TODO',
  assignToKaderId: '',
};

export default function TaskFormModal({ isOpen, onClose, onSave }: TaskFormModalProps) {
  const [form, setForm] = useState<FormState>(initialState);
  const [isSaving, setIsSaving] = useState(false);
  const user = getCurrentUser();
  const isAdmin = user.role === 'FACULTY_ADMIN';

  // Lock body scroll
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isValid = form.title.trim().length >= 2 && !!form.prokerId;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValid || isSaving) return;
    if (onSave) {
      setIsSaving(true);
      onSave({
        prokerId: form.prokerId,
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: form.deadline,
        assignedTo: form.assignToKaderId || undefined,
        status: form.status,
      });
      setIsSaving(false);
    }
    setForm(initialState);
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/40 z-40"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 id="task-modal-title" className="font-bold text-ink">
                  Tambah Task Baru
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
                {/* Judul */}
                <div>
                  <label htmlFor="task-title" className="block text-sm font-bold text-ink mb-1.5">
                    Judul Task <span className="text-primary">*</span>
                  </label>
                  <input
                    id="task-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Misal: Desain banner kajian"
                    required
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                {/* Proker */}
                <div>
                  <label htmlFor="task-proker" className="block text-sm font-bold text-ink mb-1.5">
                    Proker <span className="text-primary">*</span>
                  </label>
                  <select
                    id="task-proker"
                    value={form.prokerId}
                    onChange={(e) => setForm({ ...form, prokerId: e.target.value })}
                    required
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  >
                    <option value="">— Pilih proker —</option>
                    {prokers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.bidang})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Deskripsi */}
                <div>
                  <label htmlFor="task-desc" className="block text-sm font-bold text-ink mb-1.5">
                    Deskripsi
                  </label>
                  <textarea
                    id="task-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Detail task (opsional)"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>

                {/* Deadline + Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="task-deadline" className="block text-sm font-bold text-ink mb-1.5">
                      Deadline
                    </label>
                    <input
                      id="task-deadline"
                      type="date"
                      value={form.deadline}
                      onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="task-status" className="block text-sm font-bold text-ink mb-1.5">
                      Status
                    </label>
                    <select
                      id="task-status"
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as FormState['status'] })
                      }
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>
                </div>
              </form>

              {/* Assign ke Kader (admin only) */}
              {isAdmin && (
                <div className="px-5 pb-4">
                  <label htmlFor="task-assign" className="block text-sm font-bold text-ink mb-1.5">
                    Assign ke Kader
                  </label>
                  <select
                    id="task-assign"
                    value={form.assignToKaderId}
                    onChange={(e) => setForm({ ...form, assignToKaderId: e.target.value })}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  >
                    <option value="">— Pilih kader —</option>
                    {kaderList.filter((k) => k.status === 'ACTIVE').map((k) => (
                      <option key={k.id} value={k.id}>{k.name} — {k.bidang}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!isValid || isSaving}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${
                    !isValid || isSaving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-dark'
                  }`}
                >
                  {isSaving ? 'Menyimpan...' : 'Tambah Task'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
