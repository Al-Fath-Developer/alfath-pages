import {
  getWeeksByPeriod,
  mutabaahItemDefs,
  PERIOD_OPTIONS,
  type Period,
} from '@/data/internal/mock-mutabaah';

interface BreakdownPerItemProps {
  period: Period;
  breakdown?: Array<{ name: string; avgScore: number; maxScore: number }> | null;
}

export default function BreakdownPerItem({ period, breakdown: extBreakdown }: BreakdownPerItemProps) {
  let breakdown: Array<{ def?: any; avg: number; name: string; maxScore: number }>;

  if (extBreakdown && extBreakdown.length > 0) {
    breakdown = extBreakdown.map((b) => ({
      name: b.name,
      avg: b.avgScore,
      maxScore: b.maxScore,
    }));
  } else {
    const weeks = getWeeksByPeriod(period);
    breakdown = mutabaahItemDefs.map((def) => {
      const scores = weeks
        .filter((w) => w.isFilled && !(w.isHaid && def.skipOnHaid))
        .map((w) => {
          const v = w.values[def.id];
          if (v === null || v === undefined) return null;
          return def.toScore(v);
        })
        .filter((s): s is number => s !== null);
      const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      return { def, avg, name: def.name, maxScore: def.max ?? 7 };
    });
  }

  const periodLabel = PERIOD_OPTIONS.find((o) => o.key === period)?.label ?? '';

  // Sort dari tertinggi ke terendah
  const sorted = [...breakdown].sort((a, b) => b.avg - a.avg);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100">
        <h3 className="font-bold text-ink">Detail Per Amalan</h3>
        <p className="text-xs text-neutral-500 mt-0.5">
          Rata-rata {periodLabel.toLowerCase()} terakhir, urut dari tertinggi
        </p>
      </div>
      <div className="px-5 py-4 space-y-3">
        {sorted.map((b, i) => (
          <div key={b.name || i}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-ink flex items-center gap-2">
                {b.def ? <span>{b.def.icon}</span> : null}
                {b.name}
              </span>
              <span className="text-xs font-bold text-neutral-500">{b.avg}% avg</span>
            </div>
            <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  b.avg >= 70 ? 'bg-green-500' : b.avg >= 50 ? 'bg-primary' : 'bg-yellow-500'
                }`}
                style={{ width: `${b.avg}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
