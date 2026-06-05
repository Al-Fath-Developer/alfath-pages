'use client';

import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip as ChartTooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { TooltipItem } from 'chart.js';
import { Activity, ClipboardCheck, HandHeart, Target, TrendingUp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download } from 'lucide-react';

import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi } from '@/lib/use-api';
import {
  getCategoryLabel,
  getCategoryColor,
  getCategoryDot,
  getMotivasi,
} from '@/data/internal/stats';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTooltip, Filler, Legend);

export default function KeaktifanPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { data: apiData, isLoading } = useApi('/api/keaktifan');
  const { isAdmin, isPengurusBidang } = useRole();
  const canSeeLeaderboard = isAdmin || isPengurusBidang;

  const data = apiData as any;

  const scoreBreakdown = data?.scoreBreakdown ?? { attendanceScore: 0, mutabaahScore: 0, taskScore: 0, totalScore: 0, category: 'CUKUP_AKTIF', periodMonth: '' };
  const monthlyHistory = (data?.monthlyHistory ?? []) as Array<{ month: string; year: number; score: number; category: string }>;
  const leaderboard = (data?.leaderboard ?? []) as Array<{ id: string; name: string; bidang: string; score: number; rank: number }>;

  const motivasi = getMotivasi(scoreBreakdown.category as any, user.name);

  function handleExport() {
    const rows = leaderboard.map((k, idx) => [idx + 1, k.name, k.bidang, k.score].join(','));
    const csv = ['#', 'Nama', 'Bidang', 'Skor'].join(',') + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'keaktifan-kader.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  const months = monthlyHistory.map((h) => h.month);
  const scores = monthlyHistory.map((h) => h.score);

  const chartData = {
    labels: months.length > 0 ? months : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Skor Keaktifan',
        data: scores.length > 0 ? scores : [0, 0, 0, 0, 0, 0],
        borderColor: '#C8102E',
        backgroundColor: 'rgba(200, 16, 46, 0.08)',
        pointBackgroundColor: '#C8102E',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Target (70)',
        data: Array(months.length || 6).fill(70),
        borderColor: 'rgba(122, 106, 92, 0.4)',
        borderDash: [4, 4],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: { boxWidth: 12, font: { size: 11 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx: TooltipItem<'line'>) =>
            `${ctx.dataset.label}: ${ctx.formattedValue ?? '—'}`,
        },
      },
    },
    scales: {
      y: { beginAtZero: true, max: 100, ticks: { stepSize: 20, font: { size: 10 } } },
      x: { ticks: { font: { size: 10 }, maxRotation: 0 } },
    },
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2">
            <TrendingUp className="text-primary" size={28} />
            Dashboard Keaktifan
          </h1>
          <p className="text-sm text-neutral-500 mt-1">Ringkasan performa bulan ini.</p>
        </div>
        <div className="text-right">
          <p className="text-4xl md:text-5xl font-bold text-ink leading-none">
            {scoreBreakdown.totalScore}<span className="text-2xl text-neutral-400">/100</span>
          </p>
          <p className={`text-sm font-semibold mt-1 ${getCategoryColor(scoreBreakdown.category as any)}`}>
            ● {getCategoryLabel(scoreBreakdown.category as any)}
          </p>
        </div>
      </div>

      <div className="bg-primary-soft border border-primary/15 rounded-xl p-5 flex items-start gap-4">
        <div className="flex-shrink-0 text-2xl">{motivasi.emoji}</div>
        <div>
          <h3 className="font-bold text-ink mb-0.5">{motivasi.headline}</h3>
          <p className="text-sm text-neutral-600">{motivasi.body}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-cream-100">
            <h2 className="font-bold text-ink flex items-center gap-2"><Activity size={16} className="text-primary" />Komponen Skor</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Formula: (Absensi × 0.4) + (Mutabaah × 0.4) + (Task × 0.2)</p>
          </div>
          <div className="px-5 py-4 space-y-4">
            {[
              { label: 'Absensi', pct: 40, score: scoreBreakdown.attendanceScore, color: 'blue', href: '/internal/absensi' },
              { label: 'Mutabaah', pct: 40, score: scoreBreakdown.mutabaahScore, color: 'green', href: '/internal/mutabaah' },
              { label: 'Task', pct: 20, score: scoreBreakdown.taskScore, color: 'primary', href: '/internal/proker' },
            ].map((item) => (
              <Link key={item.label} href={item.href} className="flex items-center gap-3 p-3 rounded-lg border border-cream-200 hover:border-primary/40 hover:bg-cream-50 transition-all group">
                <div className={`w-10 h-10 rounded-full bg-${item.color}-100 flex items-center justify-center flex-shrink-0`}>
                  {item.label === 'Absensi' ? <ClipboardCheck size={18} className={`text-${item.color}-600`} /> :
                   item.label === 'Mutabaah' ? <HandHeart size={18} className={`text-${item.color}-600`} /> :
                   <Target size={18} className="text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-sm text-ink group-hover:text-primary transition-colors">{item.label}</h3>
                    <span className="text-[10px] font-bold uppercase text-neutral-400">{item.pct}%</span>
                  </div>
                  <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
                    <div className={`h-full bg-${item.color}-500 rounded-full`} style={{ width: `${item.score}%` }} />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">{item.score}%</p>
                </div>
              </Link>
            ))}
            <div className="bg-cream-50 rounded-lg p-3 text-center mt-2">
              <p className="text-xs text-neutral-500">
                ({scoreBreakdown.attendanceScore} × 0.4) + ({scoreBreakdown.mutabaahScore} × 0.4) + ({scoreBreakdown.taskScore} × 0.2)
              </p>
              <p className="text-sm font-bold text-ink mt-1">
                = {((scoreBreakdown.attendanceScore * 0.4 + scoreBreakdown.mutabaahScore * 0.4 + scoreBreakdown.taskScore * 0.2)).toFixed(1)} → <span className="text-primary">{scoreBreakdown.totalScore}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-cream-100">
            <h2 className="font-bold text-ink flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Riwayat Bulanan</h2>
            <p className="text-xs text-neutral-500 mt-0.5">6 bulan terakhir</p>
          </div>
          <div className="px-5 py-4 space-y-3">
            {monthlyHistory.map((h, i) => {
              const isLatest = i === monthlyHistory.length - 1;
              return (
                <div key={`${h.month}-${h.year}`} className={`flex items-center gap-3 p-2.5 rounded-lg ${isLatest ? 'bg-primary-soft border border-primary/15' : ''}`}>
                  <span className="text-sm font-semibold text-neutral-600 w-20 flex-shrink-0">{h.month} {h.year}</span>
                  <div className="flex-1 h-2 bg-cream-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${getCategoryDot(h.category as any)}`} style={{ width: `${h.score}%` }} />
                  </div>
                  <div className="flex items-center gap-2 w-28 flex-shrink-0 justify-end">
                    <span className="text-sm font-bold text-ink">{h.score}</span>
                    <span className={`text-[10px] font-semibold ${getCategoryColor(h.category as any)}`}>{getCategoryLabel(h.category as any)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100">
          <h2 className="font-bold text-ink flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Trend 6 Bulan</h2>
          <p className="text-xs text-neutral-500 mt-0.5">Skor per bulan dengan target 70</p>
        </div>
        <div className="px-5 py-4 h-[280px]"><Line data={chartData} options={chartOptions} /></div>
      </div>

      {canSeeLeaderboard && (
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-ink flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Leaderboard</h2>
              <p className="text-xs text-neutral-500 mt-0.5">{user.faculty.name} · {leaderboard.length} kader</p>
            </div>
            <button type="button" onClick={handleExport} className="text-xs font-semibold text-primary hover:text-primary-dark flex items-center gap-1"><Download size={12} /> Export</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-cream-100 bg-cream-50">
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">#</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Nama</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Bidang</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Total</th>
              </tr></thead>
              <tbody>
                {leaderboard.map((k) => (
                  <tr key={k.id} onClick={() => router.push(`/internal/kader/${k.id}`)} className="border-b border-cream-100 hover:bg-cream-50 transition-colors cursor-pointer">
                    <td className="px-5 py-3 font-bold text-neutral-400">{k.rank}</td>
                    <td className="px-5 py-3 font-semibold text-ink">{k.name}</td>
                    <td className="px-5 py-3 text-neutral-600">{k.bidang}</td>
                    <td className="px-5 py-3 font-bold text-ink">{k.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
