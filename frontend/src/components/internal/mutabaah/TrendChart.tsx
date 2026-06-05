'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { TooltipItem } from 'chart.js';

import { getWeeksByPeriod, type Period } from '@/data/internal/mock-mutabaah';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler, Legend);

const TARGET_SCORE = 70;

interface TrendChartProps {
  period: Period;
  trend?: Array<{ weekRange: string; totalScore: number; isHaid: boolean }> | null;
}

export default function TrendChart({ period, trend }: TrendChartProps) {
  let labels: string[];
  let scores: (number | null)[];

  if (trend && trend.length > 0) {
    labels = trend.map((w) => w.weekRange.split(' ')[0]);
    scores = trend.map((w) => (w.totalScore > 0 || !w.isHaid ? w.totalScore : null));
  } else {
    const weeks = getWeeksByPeriod(period).slice().reverse();
    labels = weeks.map((w) => w.weekRange.split(' ')[0]);
    scores = weeks.map((w) => (w.isFilled ? w.totalScore : null));
  }

  const data = {
    labels: labels.length > 0 ? labels : ['W1', 'W2', 'W3', 'W4'],
    datasets: [
      {
        label: 'Skor Mutabaah',
        data: scores.length > 0 ? scores : [0, 0, 0, 0],
        borderColor: '#C8102E',
        backgroundColor: 'rgba(200, 16, 46, 0.1)',
        pointBackgroundColor: '#C8102E',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.3,
        fill: true,
        spanGaps: true,
      },
      {
        label: `Target (${TARGET_SCORE})`,
        data: Array(labels.length || 4).fill(TARGET_SCORE),
        borderColor: 'rgba(122, 106, 92, 0.4)',
        borderDash: [4, 4],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options = {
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
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { stepSize: 20, font: { size: 10 } },
      },
      x: {
        ticks: { font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 },
      },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100">
        <h3 className="font-bold text-ink">Trend Skor Mutabaah</h3>
        <p className="text-xs text-neutral-500 mt-0.5">
          Skor per pekan dengan target {TARGET_SCORE} (garis putus-putus)
        </p>
      </div>
      <div className="px-5 py-4 h-[320px]">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
