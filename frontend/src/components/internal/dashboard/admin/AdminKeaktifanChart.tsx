'use client';

import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import Link from 'next/link';
import type { TooltipItem } from 'chart.js';

import { useApi } from '@/lib/use-api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Period = '3' | '6' | '12';

const periods: Array<{ key: Period; label: string }> = [
  { key: '3', label: '3 Bulan' },
  { key: '6', label: '6 Bulan' },
  { key: '12', label: '12 Bulan' },
];

interface AdminKeaktifanChartProps {
  defaultBidang?: string;
}

export default function AdminKeaktifanChart({ defaultBidang }: AdminKeaktifanChartProps) {
  const [period, setPeriod] = useState<Period>('6');
  const [bidangFilter, setBidangFilter] = useState(defaultBidang || 'all');
  const { data } = useApi<any>('/api/keaktifan/aggregate');

  const monthlyData = (data?.monthly ?? []) as any[];
  const perBidangData = (data?.perBidang ?? []) as any[];

  const bidangOptions = [
    { key: 'all', label: 'Semua Bidang' },
    ...perBidangData.map((b: any) => ({ key: b.bidangId, label: b.bidangName })),
  ];

  const periodNum = parseInt(period);
  const isAllBidang = bidangFilter === 'all';

  const sourceData = isAllBidang
    ? monthlyData.slice(-periodNum)
    : (perBidangData.find((b: any) => b.bidangId === bidangFilter)?.monthly?.slice(-periodNum) ?? []);

  const labels = sourceData.map((d: any) => d.month);
  const totalPerMonth = sourceData.map((d: any) => d.total);

  const chartData = {
    labels,
    datasets: [
      { label: 'Sangat Aktif', data: sourceData.map((d: any) => d.sangatAktif), backgroundColor: '#22c55e', borderRadius: 2 },
      { label: 'Aktif', data: sourceData.map((d: any) => d.aktif), backgroundColor: '#3b82f6', borderRadius: 2 },
      { label: 'Cukup Aktif', data: sourceData.map((d: any) => d.cukupAktif), backgroundColor: '#eab308', borderRadius: 2 },
      { label: 'Kurang Aktif', data: sourceData.map((d: any) => d.kurangAktif), backgroundColor: '#C8102E', borderRadius: 2 },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' as const },
    plugins: {
      legend: { position: 'bottom' as const, labels: { boxWidth: 10, font: { size: 10 }, padding: 12 } },
      tooltip: {
        callbacks: {
          afterBody: (items: TooltipItem<'bar'>[]) => {
            const idx = items[0]?.dataIndex;
            return idx !== undefined && totalPerMonth[idx] ? `Total: ${totalPerMonth[idx]} kader` : '';
          },
        },
      },
    },
    scales: {
      x: { stacked: true, ticks: { font: { size: 10 } } },
      y: { stacked: true, ticks: { stepSize: 10, font: { size: 10 } }, max: 50 },
    },
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between gap-3 flex-wrap">
        <h2 className="font-bold text-ink text-sm flex items-center gap-2">📊 Keaktifan Kader</h2>
        <Link href="/internal/keaktifan" className="text-xs font-semibold text-primary hover:text-primary-dark">Lihat Detail →</Link>
      </div>
      <div className="px-5 py-3 border-b border-cream-100 flex items-center gap-3 flex-wrap">
        <div className="flex gap-1">
          {periods.map((p) => (
            <button key={p.key} type="button" onClick={() => setPeriod(p.key)} className={`text-[10px] font-bold uppercase px-2 py-1 rounded transition-colors ${period === p.key ? 'bg-ink text-white' : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'}`}>{p.label}</button>
          ))}
        </div>
        <select value={bidangFilter} onChange={(e) => setBidangFilter(e.target.value)} className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-2 py-1 text-ink focus:outline-none focus:border-primary">
          {bidangOptions.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </div>
      <div className="px-5 py-4 h-[260px]">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
