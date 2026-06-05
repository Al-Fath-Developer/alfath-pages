'use client';
import { useSaveError } from '@/hooks/useSaveError';

import { Calendar, ChevronLeft, ChevronRight, LayoutGrid, LayoutList, Layers, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import {
  type CalendarEvent,
} from '@/data/internal/mock-events';
import AgendaFormModal from '@/components/internal/modals/AgendaFormModal';
import { useApi, useMutate } from '@/lib/use-api';

type ViewMode = 'list' | 'grid' | 'both';
const STORAGE_KEY = 'alfath:kalender-view';

const dayShort = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const monthNames = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function getEventTypeColor(type: CalendarEvent['type']): string {
  switch (type) {
    case 'absensi':
      return 'bg-blue-500';
    case 'task':
      return 'bg-yellow-500';
    case 'proker':
      return 'bg-primary';
    case 'manual':
      return 'bg-green-500';
  }
}

function formatRelativeDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  if (daysOffset === 0) return 'Hari ini';
  if (daysOffset === 1) return 'Besok';
  return `${date.getDate()} ${monthNames[date.getMonth()].slice(0, 3)}`;
}

function ListView({ events }: { events: CalendarEvent[] }) {
  const grouped = events.reduce<Record<number, CalendarEvent[]>>((acc, ev) => {
    if (!acc[ev.daysOffset]) acc[ev.daysOffset] = [];
    acc[ev.daysOffset].push(ev);
    return acc;
  }, {});
  const sortedDays = Object.keys(grouped).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-2.5">
      {sortedDays.slice(0, 4).map((day) => (
        <div key={day}>
          <p className="text-[11px] font-semibold text-neutral-600 mb-1">{formatRelativeDate(day)}</p>
          {grouped[day].map((ev) => (
            <div key={ev.id} className="flex items-start gap-2 ml-2 text-xs text-neutral-700 mb-0.5">
              <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${getEventTypeColor(ev.type)}`} />
              <span className="line-clamp-1">
                {ev.time && <span className="font-semibold">{ev.time} </span>}
                {ev.title}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

interface GridViewProps {
  monthOffset: number;
  onMonthChange: (offset: number) => void;
  events: CalendarEvent[];
}

function GridView({ monthOffset, onMonthChange, events }: GridViewProps) {
  const today = new Date();
  const targetMonth = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = targetMonth.getFullYear();
  const month = targetMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const todayDate = new Date();
  const eventDates = new Set<number>();
  events.forEach((ev: CalendarEvent) => {
    const eventDate = new Date(todayDate);
    eventDate.setDate(eventDate.getDate() + (ev.daysOffset || 0));
    if (eventDate.getFullYear() === year && eventDate.getMonth() === month) {
      eventDates.add(eventDate.getDate());
    }
  });

  const isCurrentMonth =
    targetMonth.getFullYear() === today.getFullYear() && targetMonth.getMonth() === today.getMonth();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= lastDate; d++) cells.push(d);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <h3 className="text-xs font-semibold text-ink">
          {monthNames[month].slice(0, 3)} {year}
        </h3>
        <div className="flex gap-0.5">
          <button
            type="button"
            onClick={() => onMonthChange(monthOffset - 1)}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-cream-100 text-neutral-600"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft size={12} />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(monthOffset + 1)}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-cream-100 text-neutral-600"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight size={12} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px text-center">
        {dayShort.map((d, i) => (
          <div key={i} className="text-[9px] font-bold text-neutral-500 py-0.5">
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const isToday = isCurrentMonth && d === today.getDate();
          const hasEvent = eventDates.has(d);
          return (
            <div
              key={i}
              className={`relative h-7 flex items-center justify-center text-[11px] rounded ${
                isToday ? 'bg-primary text-white font-bold' : 'text-ink hover:bg-cream-50'
              }`}
            >
              {d}
              {hasEvent && !isToday && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function KalenderWidget() {
  const [mode, setMode] = useState<ViewMode>('list');
  const [monthOffset, setMonthOffset] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const now = new Date();
  const month = now.getMonth() + 1 + monthOffset;
  const year = now.getFullYear();
  const { data: apiEvents, refetch } = useApi<any[]>(`/api/kalender?month=${month}&year=${year}`);
  const { mutate } = useMutate();
  const { saveError, setSaveError } = useSaveError();
  const [editData, setEditData] = useState<any>(null);
  const events: CalendarEvent[] = useMemo(() => {
    if (!apiEvents) return [];
    const today = new Date();
    return (apiEvents as any[]).map((e: any) => {
      const ed = new Date(e.eventDate);
      const daysDiff = Math.round((ed.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
      const typeMap: Record<string, CalendarEvent['type']> = {
        ATTENDANCE_EVENT: 'absensi',
        TASK_DEADLINE: 'task',
        PROKER: 'proker',
        MANUAL: 'manual',
      };
        return {
          id: e.id,
          title: e.title,
          type: typeMap[e.type] || 'manual',
          daysOffset: daysDiff,
          description: e.description,
          _raw: e,
        };
    });
  }, [apiEvents]);

  async function handleSaveAgenda(dto: { id?: string; title: string; date: string; time: string; description?: string; bidangId?: string; type?: string }) {
    setSaveError(null);
    try {
      const body = { title: dto.title, eventDate: `${dto.date}T${dto.time || '00:00'}:00`, description: dto.description || null, bidangId: dto.bidangId || null, eventType: dto.type || 'manual' };
      if (dto.id) {
        await mutate(`/api/kalender/${dto.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } else {
        await mutate('/api/kalender', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      }
      refetch();
      setEditData(null);
    } catch { setSaveError('Gagal menyimpan agenda'); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus agenda?')) return;
    setSaveError(null);
    try {
      await mutate(`/api/kalender/${id}`, { method: 'DELETE' });
      refetch();
    } catch { setSaveError('Gagal menghapus agenda'); }
  }

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as ViewMode | null;
    if (saved && ['list', 'grid', 'both'].includes(saved)) {
      setMode(saved);
    }
  }, []);

  function handleModeChange(newMode: ViewMode) {
    setMode(newMode);
    localStorage.setItem(STORAGE_KEY, newMode);
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-4 py-3 border-b border-cream-100 flex items-center justify-between">
        <h2 className="font-bold text-ink text-sm flex items-center gap-2">
          <Calendar size={14} className="text-primary" />
          Kalender
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setEditData(null); setIsModalOpen(true); }}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-primary text-white hover:bg-primary-dark transition-colors"
          >
            <Plus size={11} />
            Agenda
          </button>
          <div className="flex gap-0.5 bg-cream-100 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => handleModeChange('list')}
            aria-label="Mode list"
            aria-pressed={mode === 'list'}
            className={`p-1 rounded transition-colors ${
              mode === 'list' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500 hover:text-ink'
            }`}
          >
            <LayoutList size={12} />
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('grid')}
            aria-label="Mode grid"
            aria-pressed={mode === 'grid'}
            className={`p-1 rounded transition-colors ${
              mode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500 hover:text-ink'
            }`}
          >
            <LayoutGrid size={12} />
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('both')}
            aria-label="Mode keduanya"
            aria-pressed={mode === 'both'}
            className={`p-1 rounded transition-colors ${
              mode === 'both' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500 hover:text-ink'
            }`}
          >
            <Layers size={12} />
          </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 space-y-3">
        {(mode === 'grid' || mode === 'both') && (
          <GridView monthOffset={monthOffset} onMonthChange={setMonthOffset} events={events} />
        )}
        {(mode === 'list' || mode === 'both') && <ListView events={events} />}
      </div>

      <div className="px-4 py-2 border-t border-cream-100 text-right">
        <Link
          href="/internal/kalender"
          className="text-[11px] font-semibold text-primary hover:text-primary-dark transition-colors"
        >
          Lihat Kalender Penuh →
        </Link>
      </div>

      {saveError && <div className="px-4 py-2 bg-primary-soft text-sm text-primary text-center">{saveError}</div>}

      <AgendaFormModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditData(null); }} onSave={handleSaveAgenda} editData={editData} />
    </div>
  );
}
