'use client';

import { Bell, Megaphone, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useApi } from '@/lib/use-api';

export default function PengumumanCard() {
  const { data: annData, isLoading } = useApi<any>('/api/pengumuman');
  const { data: notifData } = useApi<any>('/api/pengumuman/notifications');

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  const pengumumanList = (annData as any)?.data ?? [];
  const notifikasiList = (notifData as any) ?? [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-center gap-2">
        <Megaphone size={16} className="text-primary" />
        <h2 className="font-bold text-ink">Pengumuman</h2>
      </div>
      <div className="px-5 py-4">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-500 mb-3">Dari Pengurus</h3>
        <div className="space-y-4">
          {pengumumanList.length === 0 ? (
            <p className="text-sm text-neutral-500">Belum ada pengumuman.</p>
          ) : pengumumanList.slice(0, 3).map((p: any) => (
            <article key={p.id} className="group cursor-pointer">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <p className="text-xs text-neutral-500">{p.authorName}</p>
                {p.isNew && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary"><span className="w-1.5 h-1.5 rounded-full bg-primary" />Baru</span>}
              </div>
              <h4 className="font-bold text-sm text-ink mb-1 group-hover:text-primary transition-colors">{p.title}</h4>
              <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed mb-1">{p.excerpt || p.content}</p>
              <span className="text-xs font-semibold text-primary">Baca selengkapnya →</span>
            </article>
          ))}
        </div>
      </div>
      <div className="px-5 py-4 border-t border-cream-100">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-500 mb-3 flex items-center gap-1.5"><Bell size={12} />Notifikasi Untukmu</h3>
        <div className="space-y-3">
          {notifikasiList.length === 0 ? (
            <p className="text-sm text-neutral-500">Tidak ada notifikasi baru.</p>
          ) : notifikasiList.map((n: any) => (
            <div key={n.id} className="flex items-start gap-2">
              <span className="text-primary mt-0.5">🔔</span>
              <div className="flex-1">
                <p className="text-sm text-ink leading-snug">{n.text}</p>
                <p className="text-xs text-neutral-500 mt-0.5">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="px-5 py-3 border-t border-cream-100 text-right">
        <Link href="/internal/pengumuman" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat semua pengumuman →</Link>
      </div>
    </div>
  );
}
