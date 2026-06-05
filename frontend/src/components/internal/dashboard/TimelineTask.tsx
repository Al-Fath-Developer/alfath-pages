'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ListChecks,
  AlertCircle,
  CheckCircle2,
  Circle,
  Loader2,
  ChevronDown,
} from 'lucide-react';

import TaskFormModal from '@/components/internal/modals/TaskFormModal';
import {
  type TaskStatus,
  type TaskKind,
  type TimelineItem,
} from '@/data/internal/task-types';
import { useApi } from '@/lib/use-api';

type FilterTab = 'all' | TaskKind;

interface TimelineTaskProps {
  variant?: 'kader' | 'admin';
  bidang?: string;
}

const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatDayLabel(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  if (daysOffset === 0)
    return `HARI INI — ${dayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]}`;
  if (daysOffset === 1)
    return `BESOK — ${dayNames[date.getDay()]}, ${date.getDate()} ${monthNames[date.getMonth()]}`;
  if (daysOffset === -1) return 'KEMARIN';
  return `${dayNames[date.getDay()].toUpperCase()}, ${date.getDate()} ${monthNames[date.getMonth()]}`;
}

function getDotColor(item: TimelineItem, variant: string): string {
  if (variant === 'admin') {
    if (item.daysOffset < 0) return 'bg-primary';
    if (item.daysOffset <= 3) return 'bg-yellow-500';
    return 'bg-neutral-400';
  }
  if (item.daysOffset < 0 && item.status !== 'DONE') return 'bg-primary';
  if (item.status === 'DONE') return 'bg-green-500';
  if (item.daysOffset <= 3 && item.kind === 'task_own') return 'bg-yellow-500';
  return 'bg-neutral-400';
}

function getStatusBadge(status: TaskStatus): { label: string; cls: string } {
  switch (status) {
    case 'TODO': return { label: 'TODO', cls: 'bg-neutral-100 text-neutral-700' };
    case 'IN_PROGRESS': return { label: 'IN PROGRESS', cls: 'bg-blue-100 text-blue-700' };
    case 'DONE': return { label: 'DONE', cls: 'bg-green-100 text-green-700' };
    case 'REJECTED': return { label: 'REJECTED', cls: 'bg-primary-soft text-primary' };
  }
}

function StatusIcon({ status }: { status?: TaskStatus }) {
  if (status === 'DONE') return <CheckCircle2 size={14} className="text-green-600" />;
  if (status === 'IN_PROGRESS') return <Loader2 size={14} className="text-blue-600" />;
  return <Circle size={14} className="text-neutral-500" />;
}

const adminFilterTabs: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'task_own', label: 'Task' },
  { key: 'deadline_proker', label: 'Proker' },
  { key: 'event_absensi', label: 'Absensi' },
];

const kaderFilterTabs: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'task_own', label: 'Task Saya' },
  { key: 'deadline_proker', label: 'Deadline Proker' },
];

export default function TimelineTask({ variant = 'kader', bidang }: TimelineTaskProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [collapsedDays, setCollapsedDays] = useState<Set<number>>(new Set());

  const { data: apiItems = [] } = useApi<TimelineItem[]>('/api/dashboard/timeline');
  const allItems = apiItems ?? [];

  const filtered = allItems.filter((item) => {
    const matchFilter = filter === 'all' || item.kind === filter;
    const matchBidang = !bidang || item.bidang === bidang;
    return matchFilter && matchBidang;
  });

  const grouped: Record<number, TimelineItem[]> = {};
  filtered.forEach((item) => {
    if (!grouped[item.daysOffset]) grouped[item.daysOffset] = [];
    grouped[item.daysOffset].push(item);
  });

  const sortedDays = Object.keys(grouped).map(Number).sort((a, b) => a - b);

  const filterTabs = variant === 'admin' ? adminFilterTabs : kaderFilterTabs;

  function toggleDay(day: number) {
    setCollapsedDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }

  // Auto-collapse days after the first 3 (admin only, only on first render)
  useState(() => {
    if (variant === 'admin') {
      const c = new Set<number>();
      sortedDays.forEach((d, i) => {
        if (i >= 3) c.add(d);
      });
      setCollapsedDays(c);
    }
  });

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100">
          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <h2 className="font-bold text-ink flex items-center gap-2">
              <ListChecks size={16} className="text-primary" />
              {variant === 'admin' ? 'Timeline Tugas & Proker' : 'Timeline Tugas & Deadline'}
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-primary text-white hover:bg-primary-dark transition-colors"
              >
                <span className="text-base leading-none">+</span> Tambah Task
              </button>
              <Link
                href={variant === 'admin' ? '/internal/proker' : '/internal/proker'}
                className="text-xs font-semibold text-primary hover:text-primary-dark"
              >
                Lihat Semua →
              </Link>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                  filter === tab.key
                    ? 'bg-ink text-white'
                    : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-5 py-4">
          {sortedDays.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-6">
              Tidak ada agenda dalam filter ini.
            </p>
          ) : (
            <div className="space-y-4">
              {sortedDays.map((day) => {
                const isCollapsed = collapsedDays.has(day) && variant === 'admin';
                return (
                  <div key={day}>
                    <button
                      type="button"
                      onClick={() => variant === 'admin' && toggleDay(day)}
                      className={`flex items-center gap-2 mb-2 w-full text-left ${
                        variant === 'admin' ? 'cursor-pointer hover:text-primary' : ''
                      }`}
                    >
                      <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                        {formatDayLabel(day)}
                      </h3>
                      {variant === 'admin' && (
                        <ChevronDown
                          size={12}
                          className={`text-neutral-400 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
                        />
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-2.5 ml-1">
                        {grouped[day].map((item, idx) => {
                          const isLast = idx === grouped[day].length - 1;
                          return (
                          <div key={item.id} className="flex gap-3">
                            <div className="flex flex-col items-center pt-1.5">
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getDotColor(item, variant)}`} />
                              {variant === 'admin' && grouped[day].length > 1 && !isLast && (
                                <div className="w-0.5 flex-1 min-h-[20px] bg-cream-200 my-0.5" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 flex-wrap">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    {item.status && <StatusIcon status={item.status} />}
                                    <h4 className="font-semibold text-sm text-ink leading-tight">
                                      {item.title}
                                    </h4>
                                    {item.isApprovalPending && (
                                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 whitespace-nowrap">
                                        Perlu Approval
                                      </span>
                                    )}
                                  </div>
                                  {(item.proker || item.bidang || item.assignedTo || item.description) && (
                                    <p className="text-xs text-neutral-500 mt-0.5">
                                      {item.assignedTo && variant === 'admin' && (
                                        <span className="font-medium">{item.assignedTo}</span>
                                      )}
                                      {item.assignedTo && variant === 'admin' && item.bidang && ' · '}
                                      {item.bidang && !item.proker && <>{item.bidang}</>}
                                      {item.proker && <>Proker {item.proker}</>}
                                      {item.description && <> — {item.description}</>}
                                    </p>
                                  )}
                                </div>
                                {item.status && (
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getStatusBadge(item.status).cls}`}
                                  >
                                    {getStatusBadge(item.status).label}
                                  </span>
                                )}
                              </div>
                              {item.daysOffset <= 0 && item.kind === 'task_own' && (
                                <p className="text-xs font-semibold text-yellow-700 mt-1 flex items-center gap-1">
                                  <AlertCircle size={12} />
                                  {item.daysOffset < 0 ? 'Overdue' : 'Due hari ini'}
                                </p>
                              )}
                              {item.isMandatory && (
                                <p className="text-[10px] font-bold text-primary uppercase mt-1">
                                  Wajib hadir
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <TaskFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
