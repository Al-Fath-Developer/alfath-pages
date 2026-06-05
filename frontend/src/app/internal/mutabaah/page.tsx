'use client';

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { HandHeart, Loader2, Download } from 'lucide-react';
import { useState } from 'react';

import BreakdownPerItem from '@/components/internal/mutabaah/BreakdownPerItem';
import ComparisonCard from '@/components/internal/mutabaah/ComparisonCard';
import PeriodSelector from '@/components/internal/mutabaah/PeriodSelector';
import RiwayatTable from '@/components/internal/mutabaah/RiwayatTable';
import SpotlightWeekCard from '@/components/internal/mutabaah/SpotlightWeekCard';
import StatsRow from '@/components/internal/mutabaah/StatsRow';
import TrendChart from '@/components/internal/mutabaah/TrendChart';
import { useApi } from '@/lib/use-api';
import {
  getItemIdByTemplateId,
  mutabaahItemDefs,
  type Period,
} from '@/data/internal/mock-mutabaah';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function MutabaahDashboardPage() {
  const [period, setPeriod] = useState<Period>('3m');
  const { data, isLoading } = useApi<any>(`/api/mutabaah?period=${period}`);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const stats = data?.stats ?? null;
  const trend = data?.trend ?? null;
  const breakdown = data?.breakdown ?? null;
  const history = (data?.history ?? []) as any[];

  const currentWeekData = history[0] ?? null;
  const prevWeekData = history[1] ?? null;

  // Monthly summary
  let strongest = '', weakest = '';
  if (breakdown && breakdown.length > 0) {
    const sorted = [...breakdown].sort((a: any, b: any) => b.avgScore - a.avgScore);
    strongest = sorted[0]?.name || '';
    weakest = sorted[sorted.length - 1]?.name || '';
  }

  // Radar chart data from breakdown
  const radarLabels = (breakdown ?? []).map((b: any) => {
    const def = mutabaahItemDefs.find((d) => d.templateId === 'seed-mutabaah-' + (breakdown.indexOf(b) + 1)) || mutabaahItemDefs[breakdown.indexOf(b)];
    return def?.name || b.name;
  });
  const radarScores = (breakdown ?? []).map((b: any) => b.avgScore);
  const radarData = {
    labels: radarLabels.length > 0 ? radarLabels : mutabaahItemDefs.map((d) => d.name),
    datasets: [{
      label: 'Rata-rata Skor',
      data: radarScores.length > 0 ? radarScores : mutabaahItemDefs.map(() => 0),
      backgroundColor: 'rgba(200, 16, 46, 0.15)',
      borderColor: '#C8102E',
      borderWidth: 2,
      pointBackgroundColor: '#C8102E',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
    }],
  };
  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: { stepSize: 25, font: { size: 9 }, backdropColor: 'transparent' },
        pointLabels: { font: { size: 10 } },
      },
    },
    plugins: { legend: { display: false } },
  };

  // Export CSV
  function handleExport() {
    const rows = history.map((w: any) => {
      const date = w.weekStartDate || w.id || '';
      const score = w.totalScore ?? 0;
      const status = (w.items?.length > 0 || w.isFilled) ? 'Terisi' : 'Kosong';
      const haid = w.isHaid ? 'Ya' : 'Tidak';
      return [date, w.weekRange, score, status, haid].join(',');
    });
    const csv = ['Tanggal,Pekan,Skor,Status,Haid'].join(',') + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'mutabaah-riwayat.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-1 flex items-center gap-2">
            <HandHeart className="text-primary" size={28} />
            Mutabaah Yaumiyah
          </h1>
          <p className="text-sm text-neutral-500">
            Refleksi pekanan amalan kamu — tracker progres dan konsistensi.
          </p>
        </div>
        <button type="button" onClick={handleExport}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark border border-cream-200 rounded-lg px-3 py-2 transition-colors">
          <Download size={14} /> Export CSV
        </button>
      </div>

      <SpotlightWeekCard data={currentWeekData} />

      <ComparisonCard current={currentWeekData} previous={prevWeekData} />

      {/* Monthly Summary */}
      {stats && (strongest || weakest) ? (
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-5">
          <h3 className="font-bold text-ink text-sm mb-3">Ringkasan Bulanan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="bg-cream-50 rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">Rata-rata Skor</p>
              <p className="font-bold text-ink text-lg">{stats.avgScore} / 100</p>
            </div>
            <div className="bg-cream-50 rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">Amalan Terkuat</p>
              <p className="font-bold text-green-700">{strongest || '-'}</p>
            </div>
            <div className="bg-cream-50 rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">Perlu Ditingkatkan</p>
              <p className="font-bold text-primary">{weakest || '-'}</p>
            </div>
          </div>
          <p className="text-xs text-neutral-400 mt-3">
            {stats.streak > 0 ? `${stats.streak} pekan berturut-turut terisi. ` : ''}
            {stats.filledWeeks} dari {stats.totalWeeks} pekan sudah diisi dalam periode ini.
          </p>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-lg font-bold text-ink">Statistik & Trend</h2>
        <PeriodSelector value={period} onChange={setPeriod} />
      </div>

      <StatsRow period={period} stats={stats} />

      <TrendChart period={period} trend={trend} />

      {/* Radar Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100">
          <h3 className="font-bold text-ink">Profil Amalan</h3>
          <p className="text-xs text-neutral-500 mt-0.5">Visualisasi kekuatan per aspek amalan</p>
        </div>
        <div className="px-5 py-4 h-[320px]">
          <Radar data={radarData} options={radarOptions} />
        </div>
      </div>

      <BreakdownPerItem period={period} breakdown={breakdown} />

      <RiwayatTable period={period} history={history} />
    </div>
  );
}
