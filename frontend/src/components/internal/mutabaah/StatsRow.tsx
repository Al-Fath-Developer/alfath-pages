import { TrendingUp, Flame, CheckCheck } from 'lucide-react';

import {
  getAvgScore,
  getFilledCount,
  getStreak,
  getWeeksByPeriod,
  PERIOD_OPTIONS,
  type Period,
} from '@/data/internal/mock-mutabaah';

interface StatsRowProps {
  period: Period;
  stats?: { avgScore: number; streak: number; filledWeeks: number; totalWeeks: number } | null;
}

export default function StatsRow({ period, stats }: StatsRowProps) {
  const weeks = stats ? null : getWeeksByPeriod(period);
  const avg = stats?.avgScore ?? getAvgScore(weeks!);
  const streak = stats?.streak ?? getStreak(weeks!);
  const filled = stats?.filledWeeks ?? getFilledCount(weeks!).filled;
  const total = stats?.totalWeeks ?? getFilledCount(weeks!).total;
  const periodLabel = PERIOD_OPTIONS.find((o) => o.key === period)?.label ?? '';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Avg Period */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <TrendingUp size={14} />
          Avg {periodLabel}
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-ink">
            {avg}
            <span className="text-xl text-neutral-400"> / 100</span>
          </span>
        </div>
        <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${avg}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">Rata-rata dari {filled} pekan diisi</p>
      </div>

      {/* Streak */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <Flame size={14} />
          Streak Konsisten
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-ink">{streak}</span>
          <span className="text-sm text-neutral-500">pekan</span>
          {streak >= 4 && <span className="text-xl">🔥</span>}
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">Berturut-turut diisi dari pekan ini</p>
      </div>

      {/* Filled Count */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-cream-100">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <CheckCheck size={14} />
          Pekan Diisi
        </div>
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-3xl font-bold text-ink">
            {filled}
            <span className="text-xl text-neutral-400"> / {total}</span>
          </span>
        </div>
        <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${total > 0 ? (filled / total) * 100 : 0}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">
          {Math.round(total > 0 ? (filled / total) * 100 : 0)}% konsistensi
        </p>
      </div>
    </div>
  );
}
