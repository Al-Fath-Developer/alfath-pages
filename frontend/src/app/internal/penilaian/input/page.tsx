'use client';

import { useState } from 'react';
import { ArrowLeft, Save, Loader2, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useMutate, useApi } from '@/lib/use-api';

export default function InputPenilaianPage() {
  const router = useRouter();
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [periodMonth, setPeriodMonth] = useState(currentMonth);
  const [entries, setEntries] = useState<Array<{
    userId: string;
    kehadiran: Array<{ eventId: string; eventName: string; hadir: boolean }>;
    kontribusi: { diskusi: number; inisiatif: number; tugas: number; kerjasama: number; komunikasi: number };
    kas: boolean;
    komentar: string;
  }>>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [expandedKomentar, setExpandedKomentar] = useState<Set<number>>(new Set());

  const { data: kaderData } = useApi<any>('/api/kader?limit=50');
  const kaderList = (kaderData as any)?.data ?? [];
  const { mutate, isLoading: saving } = useMutate();

  function initEntry(userId: string) {
    return {
      userId,
      kehadiran: [],
      kontribusi: { diskusi: 3, inisiatif: 3, tugas: 3, kerjasama: 3, komunikasi: 3 },
      kas: true,
      komentar: '',
    };
  }

  function loadKader() {
    setEntries(kaderList.map((k: any) => initEntry(k.id)));
  }

  function updateKontribusi(idx: number, key: string, val: number) {
    setEntries((prev) => prev.map((e, i) =>
      i === idx ? { ...e, kontribusi: { ...e.kontribusi, [key]: Math.max(1, Math.min(5, val)) } } : e,
    ));
  }

  function toggleKomentar(idx: number) {
    setExpandedKomentar((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  async function handleSave() {
    setMessage(null);
    try {
      await mutate('/api/penilaian/input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ periodMonth, entries }),
      });
      setMessage('Penilaian berhasil disimpan!');
      setTimeout(() => router.push('/internal/penilaian'), 1500);
    } catch {
      setMessage('Gagal menyimpan.');
    }
  }

  const months = Array.from({ length: 12 }, (_, i) => {
    const m = String(i + 1).padStart(2, '0');
    return { value: `${now.getFullYear()}-${m}`, label: `${now.getFullYear()}-${m}` };
  }).slice(now.getMonth() - 2, now.getMonth() + 1);

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <Link href="/internal/penilaian" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors"><ArrowLeft size={14} />Kembali ke Penilaian</Link>
      <h1 className="text-2xl md:text-3xl font-bold text-ink">Input Penilaian Bulanan</h1>
      <p className="text-sm text-neutral-500">Formula: (Kehadiran × 0.25) + (Kontribusi × 0.65) + (Kas × 0.10). Kontribusi: 1=Sangat Kurang s.d. 5=Sangat Baik.</p>

      <div className="flex items-center gap-4 flex-wrap">
        <select value={periodMonth} onChange={(e) => setPeriodMonth(e.target.value)} className="text-sm bg-white border border-cream-200 rounded-lg px-4 py-2.5 font-semibold">
          {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <button type="button" onClick={loadKader} className="text-sm font-semibold text-primary hover:text-primary-dark border border-cream-200 rounded-lg px-4 py-2.5">Muat Daftar Kader</button>
        <button type="button" onClick={handleSave} disabled={saving || entries.length === 0} className={`inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg ${saving || entries.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-dark'}`}><Save size={14} />{saving ? 'Menyimpan...' : 'Simpan Semua'}</button>
      </div>

      {message && <div className="bg-primary-soft border border-primary/20 rounded-xl p-3 text-sm text-primary text-center">{message}</div>}

      {entries.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center border border-cream-100"><p className="text-neutral-500">Klik "Muat Daftar Kader" untuk memulai.</p></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-cream-100 bg-cream-50">
                  <th className="px-3 py-3 text-left text-xs font-bold uppercase text-neutral-500 w-32">Nama</th>
                  <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Diskusi<span className="text-neutral-400"> (1-5)</span></th>
                  <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Inisiatif<span className="text-neutral-400"> (1-5)</span></th>
                  <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Tugas<span className="text-neutral-400"> (1-5)</span></th>
                  <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Kerjasama<span className="text-neutral-400"> (1-5)</span></th>
                  <th className="px-2 py-2 text-center text-[10px] font-bold uppercase text-neutral-500">Komunikasi<span className="text-neutral-400"> (1-5)</span></th>
                  <th className="px-3 py-3 text-center text-xs font-bold uppercase text-neutral-500" title="Pembayaran Kas Bulanan">Kas</th>
                  <th className="px-2 py-3 text-center text-xs font-bold uppercase text-neutral-500"><MessageSquare size={12} className="inline" /></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e, i) => {
                  const kader = kaderList[i];
                  const showKomentar = expandedKomentar.has(i);
                  return (
                    <tr key={e.userId} className={`border-b border-cream-100 hover:bg-cream-50 ${showKomentar ? 'bg-cream-50' : ''}`}>
                      <td className="px-3 py-3 font-semibold text-ink text-xs">{kader?.name ?? e.userId}</td>
                      {(['diskusi', 'inisiatif', 'tugas', 'kerjasama', 'komunikasi'] as const).map((key) => (
                        <td key={key} className="px-1 py-3 text-center">
                          <select value={(e.kontribusi as any)[key]} onChange={(ev) => updateKontribusi(i, key, parseInt(ev.target.value))} className="text-xs bg-cream-50 border border-cream-200 rounded px-1 py-1 w-12 text-center">
                            {[1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>{v}</option>)}
                          </select>
                        </td>
                      ))}
                      <td className="px-3 py-3 text-center">
                        <button type="button" onClick={() => setEntries((prev) => prev.map((r, idx) => idx === i ? { ...r, kas: !r.kas } : r))}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${e.kas ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                          {e.kas ? '✓' : '✗'}
                        </button>
                      </td>
                      <td className="px-2 py-3 text-center">
                        <button type="button" onClick={() => toggleKomentar(i)} className={`p-1 rounded ${e.komentar ? 'text-primary' : 'text-neutral-400'} hover:text-primary transition-colors`} title="Tambah komentar">
                          <MessageSquare size={14} />
                        </button>
                      </td>
                      {showKomentar && (
                        <td colSpan={8} className="px-3 pb-3">
                          <div className="bg-cream-50 rounded-lg p-2">
                            <textarea
                              value={e.komentar}
                              onChange={(ev) => setEntries((prev) => prev.map((r, idx) => idx === i ? { ...r, komentar: ev.target.value } : r))}
                              placeholder="Tulis komentar untuk anggota ini..."
                              rows={2}
                              className="w-full bg-white border border-cream-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary resize-none"
                            />
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
