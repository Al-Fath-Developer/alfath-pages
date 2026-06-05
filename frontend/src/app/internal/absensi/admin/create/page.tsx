'use client';

import { useState } from 'react';
import { ArrowLeft, Calendar, QrCode } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useMutate } from '@/lib/use-api';

export default function CreateAbsensiPage() {
  const router = useRouter();
  const { mutate, isLoading: isSaving } = useMutate();
  const [form, setForm] = useState({ title: '', description: '', date: '', timeHH: '', timeMM: '', endTimeHH: '', endTimeMM: '', enableQr: true });
  const [error, setError] = useState<string | null>(null);

  const isValid = form.title.trim().length >= 2 && !!form.date && !!(form.timeHH || form.timeMM);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || isSaving) return;
    setError(null);
    try {
      const startTime = `${form.timeHH.padStart(2, '0')}:${form.timeMM.padStart(2, '0')}`;
      const eventDate = `${form.date}T${startTime}:00`;
      const eventEndDate = (form.endTimeHH || form.endTimeMM) ? `${form.date}T${form.endTimeHH.padStart(2, '0')}:${form.endTimeMM.padStart(2, '0')}:00` : undefined;
      await mutate('/api/absensi/admin/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title.trim(), description: form.description || undefined, eventDate, eventEndDate, isQrEnabled: form.enableQr }),
      });
      router.push('/internal/absensi/admin');
    } catch { setError('Gagal membuat event'); }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <button type="button" onClick={() => router.push('/internal/absensi/admin')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors mb-6"><ArrowLeft size={14} />Kembali</button>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-6 flex items-center gap-2"><Calendar className="text-primary" size={28} />Buat Event Absensi</h1>
        {error && <div className="bg-primary-soft border border-primary/20 rounded-xl p-3 text-sm text-primary mb-4 text-center">{error}</div>}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="px-6 py-5 space-y-5">
            <div><label htmlFor="title" className="block text-sm font-bold text-ink mb-1.5">Judul Event <span className="text-primary">*</span></label><input id="title" type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Misal: Syuro Bulanan" required className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
            <div><label htmlFor="desc" className="block text-sm font-bold text-ink mb-1.5">Deskripsi</label><textarea id="desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detail event (opsional)" className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary resize-none" /></div>
            <div><label htmlFor="date" className="block text-sm font-bold text-ink mb-1.5">Tanggal <span className="text-primary">*</span></label><input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required className="w-full bg-cream-50 border-2 border-cream-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">Jam Mulai <span className="text-primary">*</span></label>
                <div className="flex items-center gap-1">
                  <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={form.timeHH} onChange={(e) => setForm({ ...form, timeHH: e.target.value.slice(0, 2) })} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                  <span className="text-sm font-bold text-neutral-400">:</span>
                  <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={form.timeMM} onChange={(e) => setForm({ ...form, timeMM: e.target.value.slice(0, 2) })} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-ink mb-1.5">Jam Selesai</label>
                <div className="flex items-center gap-1">
                  <input type="text" inputMode="numeric" maxLength={2} placeholder="HH" value={form.endTimeHH} onChange={(e) => setForm({ ...form, endTimeHH: e.target.value.slice(0, 2) })} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                  <span className="text-sm font-bold text-neutral-400">:</span>
                  <input type="text" inputMode="numeric" maxLength={2} placeholder="MM" value={form.endTimeMM} onChange={(e) => setForm({ ...form, endTimeMM: e.target.value.slice(0, 2) })} className="w-16 bg-cream-50 border-2 border-cream-200 rounded-lg px-3 py-2.5 text-sm text-center focus:outline-none focus:border-primary" />
                </div>
              </div>
            </div>
            <label className="flex items-center gap-3 p-3 bg-cream-50 rounded-lg cursor-pointer border border-cream-200 hover:border-primary/40 transition-colors"><input type="checkbox" checked={form.enableQr} onChange={(e) => setForm({ ...form, enableQr: e.target.checked })} className="w-4 h-4 accent-primary cursor-pointer" /><div><p className="text-sm font-bold text-ink flex items-center gap-1.5"><QrCode size={14} className="text-primary" />Aktifkan QR Absensi</p><p className="text-xs text-neutral-500 mt-0.5">QR akan ditampilkan saat event dimulai.</p></div></label>
          </div>
          <div className="px-6 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
            <button type="button" onClick={() => router.push('/internal/absensi/admin')} className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg">Batal</button>
            <button type="submit" disabled={!isValid || isSaving} className={`bg-primary text-white font-bold text-sm px-6 py-2.5 rounded-lg transition-colors ${!isValid || isSaving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-dark'}`}>{isSaving ? 'Menyimpan...' : 'Buat Event'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
