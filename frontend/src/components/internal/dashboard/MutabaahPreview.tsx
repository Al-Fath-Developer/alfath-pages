'use client';

import { BarChart3, HandHeart, Pencil, Loader2 } from 'lucide-react';
import Link from 'next/link';

import {
  calcWeekScore,
  getScoreCategory,
  getItemIdByTemplateId,
  mutabaahItemDefs,
  type MutabaahValues,
} from '@/data/internal/mock-mutabaah';
import { useApi } from '@/lib/use-api';

export default function MutabaahPreview() {
  const { data, isLoading } = useApi<any>('/api/mutabaah/week');

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  const entry = data?.entry;
  const weekRange = data?.weekRange ?? '';

  if (!entry) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100">
          <h2 className="font-bold text-ink flex items-center gap-2"><HandHeart size={16} className="text-primary" />Mutabaah Minggu Ini</h2>
          {weekRange && <p className="text-xs text-neutral-500 mt-0.5">{weekRange}</p>}
        </div>
        <div className="px-5 py-8 text-center">
          <span className="text-5xl mb-3 block">🤲</span>
          <p className="font-semibold text-ink mb-1">Belum isi mutabaah pekan ini</p>
          <p className="text-sm text-neutral-500 mb-5">Yuk luangkan 2 menit untuk mengisi 💪</p>
          <Link href="/internal/mutabaah/input" className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Pencil size={14} />Isi Sekarang</Link>
          <Link href="/internal/mutabaah" className="inline-flex items-center gap-1.5 border border-cream-200 hover:border-primary hover:text-primary text-sm font-semibold text-neutral-700 px-5 py-2.5 rounded-lg transition-colors ml-2"><BarChart3 size={14} />Lihat Detail</Link>
        </div>
      </div>
    );
  }

  // Map API items back to MutabaahValues for scoring
  const values: Partial<MutabaahValues> = {};
  for (const item of (entry.items ?? [])) {
    const itemId = getItemIdByTemplateId(item.templateId);
    if (itemId) (values as any)[itemId] = item.score;
  }
  const totalScore = calcWeekScore(values as MutabaahValues, entry.isHaid);
  const cat = getScoreCategory(totalScore);

  const topItems = mutabaahItemDefs
    .filter((def) => !(entry.isHaid && def.skipOnHaid))
    .slice(0, 5)
    .map((def) => {
      const v = (values as any)[def.id];
      const score = v !== null && v !== undefined ? def.toScore(v) : 0;
      return { def, score };
    });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between gap-3 flex-wrap">
        <div><h2 className="font-bold text-ink flex items-center gap-2"><HandHeart size={16} className="text-primary" />Mutabaah Minggu Ini</h2><p className="text-xs text-neutral-500 mt-0.5">{weekRange}</p></div>
        <div className="text-right"><p className="text-2xl font-bold text-ink leading-none">{totalScore}</p><span className={`text-[10px] font-bold uppercase tracking-wider ${cat.color}`}>● {cat.label}</span></div>
      </div>
      <div className="px-5 py-4">
        <div className="space-y-2.5">
          {topItems.map((it) => (
            <div key={it.def.id}>
              <div className="flex items-center justify-between text-xs mb-1"><span className="font-medium text-ink flex items-center gap-1.5"><span>{it.def.icon}</span>{it.def.name}</span><span className="text-neutral-500 font-semibold">{it.score}%</span></div>
              <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${it.score === 100 ? 'bg-green-500' : 'bg-primary'}`} style={{ width: `${it.score}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Link href="/internal/mutabaah/input" className="flex-1 flex items-center justify-center gap-2 border border-cream-200 hover:border-primary hover:text-primary text-sm font-semibold text-neutral-700 py-2.5 rounded-lg"><Pencil size={14} />Edit</Link>
          <Link href="/internal/mutabaah" className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-lg"><BarChart3 size={14} />Lihat Detail</Link>
        </div>
      </div>
    </div>
  );
}
