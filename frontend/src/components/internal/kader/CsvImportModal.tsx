'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { bidangList } from '@/data/internal/kader-types';

interface CsvRow {
  nim: string;
  bidang: string;
  jabatan: string;
}

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport?: (rows: CsvRow[]) => void;
}

const validJabatan = ['KETUA', 'WAKIL_KETUA', 'SEKBEND', 'KEPALA_BIDANG', 'WAKIL_KEPALA_BIDANG', 'SEKBEND_BIDANG', 'ANGGOTA'];

function parseCsv(text: string): CsvRow[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const rows: CsvRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length >= 3) {
      rows.push({ nim: cols[0], bidang: cols[1], jabatan: cols[2] });
    }
  }
  return rows;
}

export default function CsvImportModal({ isOpen, onClose, onImport }: CsvImportModalProps) {
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setRows(parseCsv(text));
    };
    reader.readAsText(file);
  }

  function handleDownloadTemplate() {
    const csv = 'NIM,bidang,jabatan\n202301001,Syiar,ANGGOTA\n202301002,Media,KEPALA_BIDANG';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'template-assign-kader.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    if (onImport) onImport(rows);
    setRows([]);
    setFileName('');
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
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col pointer-events-auto">
          <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between flex-shrink-0">
            <h2 className="font-bold text-ink">Import CSV — Assign Kader</h2>
            <button type="button" onClick={onClose} aria-label="Tutup"
              className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </div>

          <div className="px-5 py-4 space-y-4 overflow-y-auto flex-1">
            <div className="flex items-center justify-between">
              <p className="text-xs text-neutral-500">Format: NIM, bidang, jabatan</p>
              <button type="button" onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors">
                <Download size={12} /> Template
              </button>
            </div>

            {/* Drop zone */}
            <label className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-cream-200 rounded-xl cursor-pointer hover:border-primary/40 transition-colors bg-cream-50">
              <Upload size={24} className="text-neutral-400" />
              <p className="text-sm font-semibold text-ink">
                {fileName || 'Seret file CSV ke sini'}
              </p>
              <p className="text-xs text-neutral-500">atau klik untuk memilih file</p>
              <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
            </label>

            {/* Preview */}
            {rows.length > 0 && (
              <div>
                <p className="text-xs font-bold text-ink mb-2">Preview ({rows.length} baris):</p>
                <div className="border border-cream-200 rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-cream-50 border-b border-cream-200">
                        <th className="px-3 py-2 text-left font-bold text-neutral-500">NIM</th>
                        <th className="px-3 py-2 text-left font-bold text-neutral-500">Bidang</th>
                        <th className="px-3 py-2 text-left font-bold text-neutral-500">Jabatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} className="border-b border-cream-100 last:border-b-0">
                          <td className="px-3 py-2 text-ink">{r.nim}</td>
                          <td className="px-3 py-2 text-ink">{r.bidang}</td>
                          <td className="px-3 py-2 text-ink">{r.jabatan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 flex-shrink-0">
            <button type="button" onClick={onClose}
              className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">
              Batal
            </button>
            <button type="button" onClick={handleImport}
              disabled={rows.length === 0}
              className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${
                rows.length > 0 ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'
              }`}>
              Import {rows.length > 0 ? `${rows.length} Kader` : ''}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
