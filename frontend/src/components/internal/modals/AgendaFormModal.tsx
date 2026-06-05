'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useApi } from '@/lib/use-api';

interface AgendaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: { id?: string; title: string; date: string; time: string; description: string; bidangId?: string; type?: string }) => void;
  editData?: { id: string; title: string; description?: string; date: string; time?: string; bidangId?: string } | null;
}

type AgendaType = 'manual' | 'absensi' | 'task' | 'proker';

interface FormState {
  title: string;
  description: string;
  date: string;
  timeHH: string;
  timeMM: string;
  endTimeHH: string;
  endTimeMM: string;
  type: AgendaType;
  isMandatory: boolean;
  bidangId: string;
}

const initialState: FormState = {
  title: '',
  description: '',
  date: '',
  timeHH: '',
  timeMM: '',
  endTimeHH: '',
  endTimeMM: '',
  type: 'manual',
  isMandatory: false,
  bidangId: '',
};

const typeLabels: Record<AgendaType, string> = {
  manual: 'Manual / Lainnya',
  absensi: 'Event Absensi',
  task: 'Task Deadline',
  proker: 'Deadline Proker',
};

export default function AgendaFormModal({ isOpen, onClose, onSave, editData }: AgendaFormModalProps) {
  const [form, setForm] = useState<FormState>(initialState);
  const [isSaving, setIsSaving] = useState(false);
  const { data: bidangData } = useApi<any[]>('/api/bidang');
  const bidangList = (bidangData ?? []) as any[];

  const isEdit = !!editData;

  useEffect(() => {
    if (isOpen && editData) {
      const ed = new Date(editData.date);
      const timeStr = editData.time || `${String(ed.getHours()).padStart(2, '0')}:${String(ed.getMinutes()).padStart(2, '0')}`;
      const [hh, mm] = (timeStr || ':').split(':');
      setForm({
        title: editData.title,
        description: editData.description || '',
        date: ed.toISOString().split('T')[0],
        timeHH: hh || '',
        timeMM: mm || '',
        endTimeHH: '',
        endTimeMM: '',
        type: 'manual',
        isMandatory: false,
        bidangId: editData.bidangId || '',
      });
    } else if (isOpen) {
      setForm(initialState);
    }
  }, [isOpen, editData]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const isValid = form.title.trim().length >= 2 && !!form.date;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValid || isSaving) return;
    if (onSave) {
      setIsSaving(true);
      const waktuMulai = form.timeHH.padStart(2, '0') + ':' + form.timeMM.padStart(2, '0');
      onSave({ id: editData?.id, title: form.title.trim(), date: form.date, time: waktuMulai, description: form.description.trim(), bidangId: form.bidangId || undefined, type: form.type });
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
            aria-labelledby="agenda-modal-title"
          >
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 id="agenda-modal-title" className="font-bold text-ink">
                  {isEdit ? 'Edit Agenda' : 'Tambah Agenda Baru'}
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
                  <label htmlFor="agenda-title" className="block text-sm font-bold text-ink mb-1.5">
                    Judul Agenda <span className="text-primary">*</span>
                  </label>
                  <input
                    id="agenda-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Misal: Kajian rutin mingguan"
                    required
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                {/* Bidang */}
                <div>
                  <label htmlFor="agenda-bidang" className="block text-sm font-bold text-ink mb-1.5">Bidang</label>
                  <select id="agenda-bidang" value={form.bidangId} onChange={(e) => setForm({ ...form, bidangId: e.target.value })}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                    <option value="">— Umum (Semua Bidang) —</option>
                    {bidangList.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>

                {/* Tipe */}
                <div>
                  <label htmlFor="agenda-type" className="block text-sm font-bold text-ink mb-1.5">
                    Tipe Agenda
                  </label>
                  <select
                    id="agenda-type"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as AgendaType })}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  >
                    {(Object.keys(typeLabels) as AgendaType[]).map((t) => (
                      <option key={t} value={t}>
                        {typeLabels[t]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tanggal */}
                <div>
                  <label htmlFor="agenda-date" className="block text-sm font-bold text-ink mb-1.5">
                    Tanggal <span className="text-primary">*</span>
                  </label>
                  <input
                    id="agenda-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                {/* Waktu Mulai + Selesai */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Waktu Mulai (24h)</label>
                    <div className="flex items-center gap-1">
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="HH"
                        value={form.timeHH}
                        onChange={(e) => setForm({ ...form, timeHH: e.target.value.slice(0, 2) })}
                        className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                      <span className="text-sm font-bold text-neutral-400">:</span>
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="MM"
                        value={form.timeMM}
                        onChange={(e) => setForm({ ...form, timeMM: e.target.value.slice(0, 2) })}
                        className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Waktu Selesai (24h)</label>
                    <div className="flex items-center gap-1">
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="HH"
                        value={form.endTimeHH}
                        onChange={(e) => setForm({ ...form, endTimeHH: e.target.value.slice(0, 2) })}
                        className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                      <span className="text-sm font-bold text-neutral-400">:</span>
                      <input type="text" inputMode="numeric" maxLength={2} placeholder="MM"
                        value={form.endTimeMM}
                        onChange={(e) => setForm({ ...form, endTimeMM: e.target.value.slice(0, 2) })}
                        className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary transition-colors" />
                    </div>
                  </div>
                </div>

                {/* Deskripsi */}
                <div>
                  <label htmlFor="agenda-desc" className="block text-sm font-bold text-ink mb-1.5">
                    Deskripsi
                  </label>
                  <textarea
                    id="agenda-desc"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Detail agenda (opsional)"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>

                {/* Mandatory checkbox (hanya untuk absensi) */}
                {form.type === 'absensi' && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isMandatory}
                      onChange={(e) => setForm({ ...form, isMandatory: e.target.checked })}
                      className="w-4 h-4 accent-primary cursor-pointer"
                    />
                    <span className="text-sm text-ink">Wajib hadir</span>
                  </label>
                )}
              </form>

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
                  {isSaving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Agenda'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
