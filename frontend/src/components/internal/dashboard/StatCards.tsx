import { Activity, ClipboardCheck, HandHeart, TrendingUp } from 'lucide-react';
import Link from 'next/link';

import {
  dashboardStats as mockStats,
  getCategoryLabel,
  type DashboardStats,
} from '@/data/internal/stats';

interface Props {
  stats?: DashboardStats | null;
}

export default function StatCards({ stats }: Props) {
  const { keaktifan, absensi, mutabaah } = stats ?? mockStats;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Keaktifan */}
      <Link href="/internal/keaktifan" className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <Activity size={14} />
          Keaktifan Bulan Ini
        </div>
        <div className="flex items-baseline justify-between mb-3">
          <span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">
            {keaktifan.score}
            <span className="text-xl text-neutral-400"> / 100</span>
          </span>
          {keaktifan.delta > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-green-600">
              <TrendingUp size={12} />+{keaktifan.delta}
            </span>
          )}
        </div>
        <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${keaktifan.score}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">{getCategoryLabel(keaktifan.category)}</p>
      </Link>

      {/* Absensi */}
      <Link href="/internal/absensi" className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <ClipboardCheck size={14} />
          Absensi Bulan Ini
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">
            {absensi.hadir}
            <span className="text-xl text-neutral-400"> / {absensi.total}</span>
          </span>
        </div>
        <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${absensi.percentage}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">{absensi.percentage}% kehadiran</p>
      </Link>

      {/* Mutabaah */}
      <Link href="/internal/mutabaah" className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
          <HandHeart size={14} />
          Mutabaah Pekan Ini
        </div>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">
            {mutabaah.filled}
            <span className="text-xl text-neutral-400"> / {mutabaah.max}</span>
          </span>
        </div>
        <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${mutabaah.percentage}%` }}
          />
        </div>
        <p className="text-xs text-neutral-500 mt-1.5">{mutabaah.percentage}% terisi</p>
      </Link>
    </div>
  );
}
