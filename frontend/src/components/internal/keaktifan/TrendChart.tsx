'use client';

import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Tooltip as ChartTooltip, Filler, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { TooltipItem } from 'chart.js';
import { TrendingUp } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTooltip, Filler, Legend);

interface Props {
  history: Array<{ month: string; year: number; score: number }>;
}

export default function TrendChart({ history }: Props) {
  const months = history.map((h) => h.month);
  const scores = history.map((h) => h.score);

  const chartData = {
    labels: months.length > 0 ? months : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'],
    datasets: [
      {
        label: 'Skor Keaktifan',
        data: scores.length > 0 ? scores : [0, 0, 0, 0, 0, 0],
        borderColor: '#C8102E', backgroundColor: 'rgba(200, 16, 46, 0.08)',
        pointBackgroundColor: '#C8102E', pointBorderColor: '#fff',
        pointBorderWidth: 2, pointRadius: 5, pointHoverRadius: 7,
        tension: 0.3, fill: true,
      },
      {
        label: 'Target (70)',
        data: Array(months.length || 6).fill(70),
        borderColor: 'rgba(122, 106, 92, 0.4)', borderDash: [4, 4],
        pointRadius: 0, fill: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: { legend: { display: true, position: 'bottom' as const, labels: { boxWidth: 12, font: { size: 11 } } }, tooltip: { callbacks: { label: (ctx: TooltipItem<'line'>) => `${ctx.dataset.label}: ${ctx.formattedValue ?? '-'}` } } },
    scales: { y: { beginAtZero: true, max: 100, ticks: { stepSize: 20, font: { size: 10 } } }, x: { ticks: { font: { size: 10 }, maxRotation: 0 } } },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink flex items-center gap-2"><TrendingUp size={16} className="text-primary" />Trend 6 Bulan</h2><p className="text-xs text-neutral-500 mt-0.5">Skor per bulan dengan target 70</p></div>
      <div className="px-5 py-4 h-[280px]"><Line data={chartData} options={chartOptions} /></div>
    </div>
  );
}
