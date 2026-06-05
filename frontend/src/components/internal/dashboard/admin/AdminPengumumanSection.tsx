'use client';
import { useSaveError } from '@/hooks/useSaveError';

import { useState } from 'react';
import { Megaphone, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useAuth } from '@/lib/auth-context';
import { useApi, useMutate } from '@/lib/use-api';
import PengumumanFormModal from '@/components/internal/dashboard/admin/PengumumanFormModal';

export default function AdminPengumumanSection() {
  const { user } = useAuth();
  const { data, isLoading, refetch } = useApi<any>('/api/pengumuman');
  const { mutate } = useMutate();
  const [formOpen, setFormOpen] = useState(false);
  const { saveError, setSaveError } = useSaveError();

  const announcements = (data as any)?.data ?? [];

  async function handleSave(dto: { title: string; content: string }) {
    setSaveError(null);
    try {
      await mutate('/api/pengumuman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: dto.title, content: dto.content }),
      });
      setFormOpen(false);
      refetch();
    } catch { setSaveError('Gagal menyimpan pengumuman'); }
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
        <h2 className="font-bold text-ink flex items-center gap-2"><Megaphone size={16} className="text-primary" />Pengumuman</h2>
        <button type="button" onClick={() => setFormOpen(true)} className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-primary text-white hover:bg-primary-dark transition-colors"><Plus size={11} />Buat Baru</button>
      </div>
      <div className="divide-y divide-cream-100">
        {saveError && <div className="px-5 py-3 bg-primary-soft text-sm text-primary text-center">{saveError}</div>}
        {announcements.length === 0 ? (
          <div className="px-5 py-8 text-center"><p className="text-sm text-neutral-500">Belum ada pengumuman.</p></div>
        ) : announcements.slice(0, 3).map((a: any) => (
          <article key={a.id} className="px-5 py-4 group hover:bg-cream-50 transition-colors cursor-pointer">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs text-neutral-500">{a.authorName}</span>
              {a.isNew && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary"><span className="w-1.5 h-1.5 rounded-full bg-primary" />Baru</span>}
            </div>
            <h4 className="font-bold text-sm text-ink mb-1 group-hover:text-primary transition-colors">{a.title}</h4>
            <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">{a.excerpt || a.content}</p>
          </article>
        ))}
      </div>
      <div className="px-5 py-3 border-t border-cream-100 text-right">
        <Link href="/internal/pengumuman" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat semua pengumuman</Link>
      </div>
      <PengumumanFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} />
    </div>
  );
}
