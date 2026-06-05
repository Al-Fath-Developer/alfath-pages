'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';

import { getUpcomingItems, type TimelineItem } from '@/data/internal/task-types';

const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function getMonday(weekOffset: number): Date {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diffToMonday + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function formatDateRange(monday: Date): string {
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const sameMonth = monday.getMonth() === sunday.getMonth();
  if (sameMonth) {
    return `${monday.getDate()}–${sunday.getDate()} ${monthNames[sunday.getMonth()]} ${sunday.getFullYear()}`;
  }
  return `${monday.getDate()} ${monthNames[monday.getMonth()]} – ${sunday.getDate()} ${monthNames[sunday.getMonth()]} ${sunday.getFullYear()}`;
}

function getDayItems(dayDate: Date): { tasks: TimelineItem[]; deadlines: TimelineItem[] } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetMidnight = new Date(dayDate);
  targetMidnight.setHours(0, 0, 0, 0);
  const daysOffset = Math.round(
    (targetMidnight.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  const allItems = getUpcomingItems(30, 30);
  const dayItems = allItems.filter((item) => item.daysOffset === daysOffset);

  return {
    tasks: dayItems.filter((item) => item.kind === 'task_own'),
    deadlines: dayItems.filter(
      (item) => item.kind === 'deadline_proker' || item.kind === 'event_absensi',
    ),
  };
}

interface WeekStripProps {
  onSelectDay?: (daysOffset: number) => void;
}

export default function WeekStrip({ onSelectDay }: WeekStripProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const monday = useMemo(() => getMonday(weekOffset), [weekOffset]);

  const days = useMemo(() => {
    const result: Array<{ date: Date; tasks: TimelineItem[]; deadlines: TimelineItem[] }> = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + i);
      const { tasks, deadlines } = getDayItems(dayDate);
      result.push({ date: dayDate, tasks, deadlines });
    }
    return result;
  }, [monday]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isCurrentWeek =
    getMonday(0).toDateString() === monday.toDateString();

  const totalCount = days.reduce((sum, d) => sum + d.tasks.length + d.deadlines.length, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-cream-100 flex items-center justify-between">
        <h3 className="font-bold text-ink text-sm flex items-center gap-2">
          📅 Timeline Mingguan
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-500">{formatDateRange(monday)}</span>
          <div className="flex gap-0.5">
            <button
              type="button"
              onClick={() => setWeekOffset((o) => o - 1)}
              className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-cream-100 text-neutral-600 transition-colors"
              aria-label="Minggu sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isCurrentWeek) setWeekOffset((o) => o + 1);
              }}
              disabled={isCurrentWeek}
              className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors ${
                isCurrentWeek
                  ? 'text-neutral-300 cursor-not-allowed'
                  : 'hover:bg-cream-100 text-neutral-600'
              }`}
              aria-label="Minggu berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dateNum = day.date.getDate();
          const dayIdx = day.date.getDay();
          const isToday = day.date.toDateString() === today.toDateString();
          const count = day.tasks.length + day.deadlines.length;
          const hasOverdue = day.tasks.some(
            (t) => t.status !== 'DONE' && day.date < today,
          );

          return (
            <button
              key={dateNum}
              type="button"
              disabled={count === 0}
              onClick={() => {
                const daysOffset = Math.round(
                  (day.date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
                );
                onSelectDay?.(daysOffset);
              }}
              className="group relative flex flex-col items-center rounded-lg py-2 transition-colors text-center"
              title={
                count > 0
                  ? [
                      ...day.tasks.map((t) => `${t.title} (task)`),
                      ...day.deadlines.map((d) => `${d.title} (deadline)`),
                    ].join('\n')
                  : undefined
              }
            >
              <span className="text-[10px] font-semibold uppercase text-neutral-400 mb-0.5">
                {dayNames[dayIdx]}
              </span>
              <span
                className={`text-sm font-bold rounded-full w-8 h-8 flex items-center justify-center transition-colors ${
                  isToday
                    ? 'bg-primary text-white'
                    : 'text-ink group-hover:bg-cream-50'
                }`}
              >
                {dateNum}
              </span>

              {/* Dots */}
              {count > 0 && (
                <div className="flex items-center gap-0.5 mt-1.5">
                  {day.tasks.length > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${hasOverdue ? 'bg-primary animate-pulse' : 'bg-primary'}`}
                    />
                  )}
                  {day.deadlines.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                  )}
                  {count > 2 && (
                    <span className="text-[9px] font-bold text-neutral-400 ml-0.5 leading-none">
                      +{count - 2}
                    </span>
                  )}
                </div>
              )}

              {/* Hover tooltip counter */}
              {count > 0 && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-ink text-white text-[9px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap z-10">
                  {day.tasks.length > 0 && `${day.tasks.length} task`}
                  {day.tasks.length > 0 && day.deadlines.length > 0 && ' · '}
                  {day.deadlines.length > 0 && `${day.deadlines.length} deadline`}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {totalCount === 0 && (
        <div className="px-4 pb-4 text-center">
          <p className="text-xs text-neutral-400">Tidak ada task atau deadline minggu ini.</p>
        </div>
      )}
    </div>
  );
}
