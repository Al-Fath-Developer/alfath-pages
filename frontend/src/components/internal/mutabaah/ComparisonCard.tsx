import { TrendingDown, TrendingUp, Minus, ArrowRightLeft } from 'lucide-react';

import {
  getItemIdByTemplateId,
  mutabaahItemDefs,
} from '@/data/internal/mock-mutabaah';

interface WeekData {
  weekRange?: string;
  totalScore: number;
  isFilled: boolean;
  isHaid: boolean;
  items?: Array<{ templateId: string; templateName: string; score: number; maxScore: number }>;
}

interface ComparisonCardProps {
  current?: WeekData | null;
  previous?: WeekData | null;
}

interface ItemComparison {
  id: string;
  icon: string;
  name: string;
  currentScore: number;
  prevScore: number;
  delta: number;
  isSkipped: boolean;
}

function getItemScore(weekData: WeekData | undefined | null, itemId: string): number | null {
  if (!weekData) return null;
  const def = mutabaahItemDefs.find((d) => d.id === itemId);
  if (!def) return null;
  const apiItem = weekData.items?.find((item) => getItemIdByTemplateId(item.templateId) === itemId);
  if (apiItem) return def.toScore(apiItem.score);
  return null;
}

export default function ComparisonCard({ current: currentProp, previous: prevProp }: ComparisonCardProps) {
  if (!currentProp || !prevProp || !prevProp.isFilled) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-5">
        <h3 className="font-bold text-ink flex items-center gap-2 mb-3">
          <ArrowRightLeft size={16} className="text-primary" />
          Perbandingan dengan Pekan Lalu
        </h3>
        <p className="text-sm text-neutral-500">
          Belum ada data pekan lalu untuk dibandingkan.
        </p>
      </div>
    );
  }

  const comparisons: ItemComparison[] = mutabaahItemDefs.map((def) => {
    const skipped = Boolean((currentProp.isHaid || prevProp.isHaid) && def.skipOnHaid);
    const cs = getItemScore(currentProp, def.id) ?? 0;
    const ps = getItemScore(prevProp, def.id) ?? 0;
    return {
      id: def.id,
      icon: def.icon,
      name: def.name,
      currentScore: cs,
      prevScore: ps,
      delta: cs - ps,
      isSkipped: skipped,
    };
  });

  const sorted = [...comparisons].filter((c) => !c.isSkipped).sort((a, b) => b.delta - a.delta);
  const totalDelta = currentProp.totalScore - prevProp.totalScore;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="font-bold text-ink flex items-center gap-2">
            <ArrowRightLeft size={16} className="text-primary" />
            Perbandingan dengan Pekan Lalu
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">Pekan lalu - {prevProp.weekRange}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-500">Total:</span>
          <span className={`inline-flex items-center gap-1 text-sm font-bold ${totalDelta > 0 ? 'text-green-700' : totalDelta < 0 ? 'text-primary' : 'text-neutral-500'}`}>
            {totalDelta > 0 && <TrendingUp size={14} />}
            {totalDelta < 0 && <TrendingDown size={14} />}
            {totalDelta === 0 && <Minus size={14} />}
            {prevProp.totalScore} - {currentProp.totalScore}
            <span>({totalDelta > 0 ? '+' : ''}{totalDelta})</span>
          </span>
        </div>
      </div>

      <div className="px-5 py-4">
        <div className="space-y-3">
          {sorted.map((c) => {
            const positive = c.delta > 0;
            const negative = c.delta < 0;
            return (
              <div key={c.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
                <div className="flex items-center gap-2 min-w-[140px]">
                  <span className="text-base">{c.icon}</span>
                  <span className="text-sm text-ink font-medium">{c.name}</span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex-1 relative h-5 bg-cream-50 rounded">
                    <div className="absolute top-0 left-0 h-full bg-cream-200 rounded" style={{ width: `${c.prevScore}%` }} />
                    <div className={`absolute top-0 left-0 h-full rounded transition-all ${positive ? 'bg-green-500/70' : negative ? 'bg-primary/70' : 'bg-neutral-400/70'}`} style={{ width: `${c.currentScore}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs whitespace-nowrap min-w-[100px] justify-end">
                  <span className="text-neutral-500 tabular-nums">{c.prevScore} - {c.currentScore}</span>
                  <span className={`inline-flex items-center gap-0.5 font-bold tabular-nums ${positive ? 'text-green-700' : negative ? 'text-primary' : 'text-neutral-500'}`}>
                    {positive && <TrendingUp size={11} />}
                    {negative && <TrendingDown size={11} />}
                    {!positive && !negative && <Minus size={11} />}
                    {c.delta > 0 ? '+' : ''}{c.delta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-5 pt-4 border-t border-cream-100 text-xs text-neutral-500 flex-wrap">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 bg-cream-200 rounded" /> Pekan lalu</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 bg-green-500/70 rounded" /> Pekan ini (naik)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 bg-primary/70 rounded" /> Pekan ini (turun)</span>
        </div>
      </div>
    </div>
  );
}
