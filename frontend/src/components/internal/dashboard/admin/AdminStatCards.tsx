import { Activity, TrendingUp, Users, ClipboardList } from 'lucide-react';
import Link from 'next/link';

import { adminDashboardStats as mockStats } from '@/data/internal/admin-stats';
import { getCategoryLabel, getCategoryColor } from '@/data/internal/stats';
import type { AdminDashboardStats } from '@/data/internal/admin-stats';

function LinkCard({
  href,
  icon: Icon,
  label,
  value,
  sub,
  children,
}: {
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string | number;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link href={href}
      className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group block">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">
        <Icon size={14} />
        {label}
      </div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">{value}</span>
        {children}
      </div>
      {sub && <p className="text-xs text-neutral-500">{sub}</p>}
    </Link>
  );
}

interface AdminStatCardsProps {
  bidang?: string | null;
  stats?: AdminDashboardStats | null;
}

export default function AdminStatCards({ bidang, stats: statsProp }: AdminStatCardsProps) {
  const stats = statsProp ?? mockStats;

  if (bidang) {
    const avgKeaktifan = stats.rataAktif.score;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <LinkCard href={`/internal/kader?bidang=${encodeURIComponent(bidang)}`} icon={Users} label={`Anggota ${bidang}`} value={stats.totalKaderAktif.count}
          sub="bidang sendiri" />
        <LinkCard href="/internal/absensi/admin" icon={ClipboardList} label="Event Bulan Ini" value={stats.eventBulanIni.count}
          sub={`${stats.eventBulanIni.weekCount} minggu ini`} />
        <LinkCard href="/internal/keaktifan" icon={Activity} label="Rata2 Aktif Bidang" value={avgKeaktifan}
          sub={`${bidang}`} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <LinkCard href="/internal/kader" icon={Users} label="Total Kader Aktif" value={stats.totalKaderAktif.count}
        sub={`${stats.totalKaderAktif.delta > 0 ? '+' : ''}${stats.totalKaderAktif.delta} bln ini`}>
        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-green-600">
          <TrendingUp size={12} />+{stats.totalKaderAktif.delta}
        </span>
      </LinkCard>

      <LinkCard href="/internal/absensi/admin" icon={ClipboardList} label="Event Bulan Ini" value={stats.eventBulanIni.count}
        sub={`${stats.eventBulanIni.weekCount} minggu ini`} />

      <LinkCard href="/internal/keaktifan" icon={Activity} label="Rata2 Aktif" value={stats.rataAktif.score}
        sub={`vs ${stats.rataAktif.prevScore} bln lalu`}>
        <span className={`text-xs font-semibold ${getCategoryColor(stats.rataAktif.category)}`}>
          {getCategoryLabel(stats.rataAktif.category)}
        </span>
      </LinkCard>
    </div>
  );
}
