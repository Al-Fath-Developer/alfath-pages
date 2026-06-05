import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import {
  getScoreCategory,
  getItemIdByTemplateId,
  mutabaahItemDefs,
  type MutabaahItemId,
} from '@/data/internal/mock-mutabaah';

const categoryGroups: Array<{ label: string; items: MutabaahItemId[] }> = [
  { label: 'Shalat', items: ['shalat_fardhu', 'berjamaah'] },
  { label: 'Tilawah', items: ['tilawah', 'al_kahfi_yasin'] },
  { label: 'Sunnah', items: ['tahajud', 'dhuha', 'shaum'] },
  { label: 'Lain', items: ['al_matsurat', 'sedekah'] },
];

interface WeekData {
  weekRange: string;
  totalScore: number;
  isFilled: boolean;
  isHaid: boolean;
  items: Array<{ templateId: string; templateName: string; score: number; maxScore: number }>;
}

interface Props {
  data?: WeekData | null;
}

export default function SpotlightWeekCard({ data }: Props) {
  if (!data) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-cream-100">
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary block mb-1">Pekan Ini</span>
          <h2 className="text-xl font-bold text-ink">-</h2>
        </div>
        <div className="px-6 py-10 text-center">
          <p className="font-semibold text-ink mb-1">Belum ada data mutabaah</p>
          <p className="text-sm text-neutral-500 mb-5">Yuk mulai isi mutabaah pekan ini.</p>
          <Link href="/internal/mutabaah/input" className="inline-flex items-center gap-2 bg-primary text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors">
            Isi Mutabaah Sekarang <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  const cat = getScoreCategory(data.totalScore);

  // Map API items to scores per category group
  const groupScores = categoryGroups.map((group) => {
    const scores = group.items
      .map((id) => {
        const def = mutabaahItemDefs.find((d) => d.id === id);
        if (!def) return null;
        if (data.isHaid && def.skipOnHaid) return null;
        // Find score from API items array by mapping templateId
        const apiItem = data.items?.find((item) => getItemIdByTemplateId(item.templateId) === id);
        if (apiItem) return def.toScore(apiItem.score);
        return null;
      })
      .filter((s): s is number => s !== null);
    const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return { label: group.label, score: avg };
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-cream-100 flex items-start justify-between gap-3 flex-wrap">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary block mb-1">Pekan Ini</span>
          <h2 className="text-xl font-bold text-ink">{data.weekRange}</h2>
        </div>
        {data.isFilled ? (
          <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${cat.bg} ${cat.color}`}>Sudah diisi</span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-cream-100 text-neutral-600">Belum diisi</span>
        )}
      </div>

      {data.isFilled ? (
        <>
          <div className="px-6 py-6 flex items-center gap-6 flex-wrap">
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-bold text-ink leading-none">{data.totalScore}</span>
              <span className={`text-sm font-bold ${cat.color}`}>{cat.label}</span>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-cream-100">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500 mb-3">Breakdown per Kategori</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {groupScores.map((g) => (
                <div key={g.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-ink">{g.label}</span>
                    <span className="text-xs font-bold text-neutral-600">{g.score}%</span>
                  </div>
                  <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${g.score >= 70 ? 'bg-green-500' : g.score >= 50 ? 'bg-primary' : 'bg-yellow-500'}`} style={{ width: `${g.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-4 border-t border-cream-100">
            <Link href="/internal/mutabaah/input" className="inline-flex items-center gap-2 bg-primary text-white font-bold text-sm px-5 py-3 rounded-lg hover:bg-primary-dark transition-colors">
              Edit Jawaban <ArrowRight size={14} />
            </Link>
          </div>
        </>
      ) : (
        <div className="px-6 py-10 text-center">
          <p className="font-semibold text-ink mb-1">Belum isi mutabaah pekan ini</p>
          <p className="text-sm text-neutral-500 mb-5">Yuk luangkan 2 menit untuk merefleksikan pekan kamu.</p>
          <Link href="/internal/mutabaah/input" className="inline-flex items-center gap-2 bg-primary text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors">
            Isi Mutabaah Sekarang <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
