'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import type { ProkerDetail } from '@/data/internal/proker-data';
import {useAuth} from '@/lib/auth-context';

interface ProkerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<ProkerDetail>, id?: string) => void;
  editProker?: ProkerDetail | null;
}

const bidangOptions = ['Inti', 'Syiar', 'Media', 'Kaderisasi', 'Semua Bidang'];
const jenisKegiatanOptions = ['Pembinaan Anggota / Internal', 'Kegiatan Kolaborasi', 'Pengabdian Masyarakat / Eksternal'];
const jenisPesertaOptions = ['Internal', 'Mixed'];

export default function ProkerFormModal({ isOpen, onClose, onSave, editProker }: ProkerFormModalProps) {
  const isEdit = !!editProker;
  const {user} = useAuth();
  const isPengurusBidang = user.jabatan === 'KEPALA_BIDANG' || user.jabatan === 'WAKIL_KEPALA_BIDANG' || user.jabatan === 'SEKBEND_BIDANG';
  const defaultBidang = isPengurusBidang && user.bidang ? user.bidang : 'Inti';

  const [title, setTitle] = useState('');
  const [bidang, setBidang] = useState(defaultBidang);
  const [pic, setPic] = useState('');
  const [jenisKegiatan, setJenisKegiatan] = useState('Pembinaan Anggota / Internal');
  const [jenisPeserta, setJenisPeserta] = useState('Internal');
  const [tempat, setTempat] = useState('');
  const [waktu, setWaktu] = useState('');
  const [dana, setDana] = useState('');
  const [latarBelakang, setLatarBelakang] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [indikator, setIndikator] = useState<string[]>(['']);
  const [dampak, setDampak] = useState<string[]>(['']);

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

  useEffect(() => {
    if (isOpen && editProker) {
      setTitle(editProker.title);
      setBidang(editProker.bidang);
      setPic(editProker.pic || '');
      setJenisKegiatan(editProker.jenisKegiatan);
      setJenisPeserta(editProker.jenisPeserta);
      setTempat(editProker.tempat);
      setWaktu(editProker.waktu);
      setDana(editProker.dana.replace(/[^0-9]/g, ''));
      setLatarBelakang(editProker.latarBelakang);
      setDeskripsi(editProker.deskripsi);
      setIndikator(editProker.indikator.length > 0 ? editProker.indikator : ['']);
      setDampak(editProker.dampak.length > 0 ? editProker.dampak : ['']);
    } else if (isOpen) {
      setTitle(''); setBidang(defaultBidang); setPic(''); setJenisKegiatan('Pembinaan Anggota / Internal');
      setJenisPeserta('Internal'); setTempat(''); setWaktu(''); setDana('');
      setLatarBelakang(''); setDeskripsi('');
      setIndikator(['']); setDampak(['']);
    }
  }, [isOpen, editProker]);

  const isValid = title.trim().length >= 2;

  function handleSave() {
    if (!isValid) return;
    const danaNum = parseInt(dana) || 0;
    const danaStr = danaNum > 0 ? `Rp${danaNum.toLocaleString('id-ID')}` : 'Rp0';
    onSave({
      title: title.trim(),
      bidang,
      pic: pic.trim(),
      jenisKegiatan,
      jenisPeserta,
      tempat,
      waktu,
      dana: danaStr,
      latarBelakang,
      deskripsi,
      indikator: indikator.filter((i) => i.trim()),
      dampak: dampak.filter((d) => d.trim()),
      startDate: waktu.split('—')[0]?.trim() || waktu,
      endDate: waktu.split('—')[1]?.trim() || waktu,
    }, editProker?.id);
    onClose();
  }

  function addIndikator() { setIndikator((prev) => [...prev, '']); }
  function updateIndikator(idx: number, val: string) { setIndikator((prev) => prev.map((i, x) => (x === idx ? val : i))); }
  function removeIndikator(idx: number) { setIndikator((prev) => prev.filter((_, x) => x !== idx)); }

  function addDampak() { setDampak((prev) => [...prev, '']); }
  function updateDampak(idx: number, val: string) { setDampak((prev) => prev.map((i, x) => (x === idx ? val : i))); }
  function removeDampak(idx: number) { setDampak((prev) => prev.filter((_, x) => x !== idx)); }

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
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto">
              <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="font-bold text-ink">{isEdit ? 'Edit Proker' : 'Proker Baru'}</h2>
                <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
              </div>

              <div className="px-5 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Judul <span className="text-primary">*</span></label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">PIC (Penanggung Jawab)</label>
                    <input type="text" value={pic} onChange={(e) => setPic(e.target.value)} placeholder="Nama PIC"
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Jenis Kegiatan</label>
                    <select value={jenisKegiatan} onChange={(e) => setJenisKegiatan(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                      {jenisKegiatanOptions.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Jenis Peserta</label>
                    <select value={jenisPeserta} onChange={(e) => setJenisPeserta(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors">
                      {jenisPesertaOptions.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Dana (Rp)</label>
                    <input type="number" value={dana} onChange={(e) => setDana(e.target.value)}
                      className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Tempat</label>
                  <input type="text" value={tempat} onChange={(e) => setTempat(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Waktu</label>
                  <input type="text" value={waktu} onChange={(e) => setWaktu(e.target.value)} placeholder="7 Maret 2026"
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Latar Belakang</label>
                  <textarea rows={3} value={latarBelakang} onChange={(e) => setLatarBelakang(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label>
                  <textarea rows={3} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)}
                    className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
                </div>

                {/* Indikator */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-bold text-ink">Indikator Keberhasilan</label>
                    <button type="button" onClick={addIndikator} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"><Plus size={12} /> Tambah</button>
                  </div>
                  <div className="space-y-2">
                    {indikator.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-xs text-neutral-400 w-4">{i + 1}.</span>
                        <input type="text" value={item} onChange={(e) => updateIndikator(i, e.target.value)}
                          className="flex-1 bg-cream-50 border border-cream-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-primary transition-colors" />
                        {indikator.length > 1 && (
                          <button type="button" onClick={() => removeIndikator(i)} className="text-neutral-400 hover:text-primary"><Trash2 size={12} /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dampak */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-bold text-ink">Dampak yang Diharapkan</label>
                    <button type="button" onClick={addDampak} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"><Plus size={12} /> Tambah</button>
                  </div>
                  <div className="space-y-2">
                    {dampak.map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-xs text-neutral-400 w-4">{i + 1}.</span>
                        <input type="text" value={item} onChange={(e) => updateDampak(i, e.target.value)}
                          className="flex-1 bg-cream-50 border border-cream-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-primary transition-colors" />
                        {dampak.length > 1 && (
                          <button type="button" onClick={() => removeDampak(i)} className="text-neutral-400 hover:text-primary"><Trash2 size={12} /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
                <button type="button" onClick={onClose} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Batal</button>
                <button type="button" onClick={handleSave} disabled={!isValid}
                  className={`bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg transition-colors ${isValid ? 'hover:bg-primary-dark' : 'opacity-50 cursor-not-allowed'}`}>Simpan</button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
