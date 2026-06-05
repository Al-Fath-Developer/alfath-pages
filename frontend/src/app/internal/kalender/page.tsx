'use client';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { useSaveError } from '@/hooks/useSaveError';

import { Calendar, ChevronLeft, ChevronRight, LayoutGrid, LayoutList, Layers, Loader2, Pencil, Trash2 } from 'lucide-react';
import ErrorAlert from '@/components/shared/ErrorAlert';
import { useEffect, useMemo, useState } from 'react';

import AgendaFormModal from '@/components/internal/modals/AgendaFormModal';
import { useAuth } from '@/lib/auth-context';
import { useApi, useMutate } from '@/lib/use-api';

type ViewMode = 'list' | 'grid' | 'both';
type EventTypeFilter = 'all' | string;
const STORAGE_KEY = 'alfath:kalender-page-view';
const FILTER_KEY = 'alfath:kalender-page-filter';

const dayShort = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

interface CalEvent {
  id: string; title: string; type: string; description: string | null;
  eventDate: string; eventEndDate: string | null; creatorName: string;
  bidang?: { id: string; name: string } | null;
  source: { attendanceEvent: any; task: any; proker: any } | null;
}

const typeMeta: Record<string, { label: string; color: string; bg: string }> = {
  ATTENDANCE_EVENT: { label: 'Absensi', color: 'text-blue-600', bg: 'bg-blue-100' },
  TASK_DEADLINE: { label: 'Task', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  PROKER: { label: 'Proker', color: 'text-primary', bg: 'bg-primary-soft' },
  MANUAL: { label: 'Manual', color: 'text-green-700', bg: 'bg-green-100' },
};

export default function KalenderPage() {
  const { user } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [mode, setMode] = useState<ViewMode>('both');
  const [filter, setFilter] = useState<EventTypeFilter>('all');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const { saveError, setSaveError } = useSaveError();

  const { data: rawEvents = [], isLoading, refetch } = useApi<CalEvent[]>(`/api/kalender?month=${month}&year=${year}`);
  const events = rawEvents ?? [];
  const { mutate } = useMutate();

  useEffect(() => {
    const savedMode = localStorage.getItem(STORAGE_KEY) as ViewMode | null;
    if (savedMode && ['list', 'grid', 'both'].includes(savedMode)) setMode(savedMode);
    const savedFilter = localStorage.getItem(FILTER_KEY) as EventTypeFilter | null;
    if (savedFilter) setFilter(savedFilter);
  }, []);

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter((ev) => ev.type === filter);
  }, [events, filter]);

  function handleModeChange(m: ViewMode) { setMode(m); localStorage.setItem(STORAGE_KEY, m); }
  function handleFilterChange(f: EventTypeFilter) { setFilter(f); localStorage.setItem(FILTER_KEY, f); }
  function prevMonth() { if (month === 1) { setMonth(12); setYear(year - 1); } else { setMonth(month - 1); } }
  function nextMonth() { if (month === 12) { setMonth(1); setYear(year + 1); } else { setMonth(month + 1); } }

  async function handleSaveAgenda(dto: { id?: string; title: string; date: string; time: string; description: string; bidangId?: string; type?: string }) {
    setSaveError(null);
    try {
      const body = { title: dto.title, eventDate: dto.date, description: dto.description || null, bidangId: dto.bidangId || null, eventType: dto.type || 'manual' };
      if (dto.id) {
        await mutate(`/api/kalender/${dto.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      } else {
        await mutate('/api/kalender', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      }
      setIsModalOpen(false);
      setEditData(null);
      refetch();
    } catch { setSaveError('Gagal menyimpan agenda'); }
  }

  async function handleDeleteEvent(id: string) {
    if (!confirm('Hapus agenda ini?')) return;
    setSaveError(null);
    try {
      await mutate(`/api/kalender/${id}`, { method: 'DELETE' });
      refetch();
    } catch { setSaveError('Gagal menghapus agenda'); }
  }

  const eventDates = new Set<number>();
  filteredEvents.forEach((ev) => {
    const d = new Date(ev.eventDate);
    if (d.getFullYear() === year && d.getMonth() + 1 === month) eventDates.add(d.getDate());
  });

  const firstDay = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();
  const today = new Date();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= lastDate; d++) cells.push(d);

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
        <div><h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-1 flex items-center gap-2"><Calendar className="text-primary" size={28} />Kalender</h1><p className="text-sm text-neutral-500">Semua agenda kamu di satu tempat.</p></div>
        <button type="button" onClick={() => { setEditData(null); setIsModalOpen(true); }} className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><span className="text-base leading-none">+</span> Tambah Agenda</button>
      </div>

      <ErrorAlert message={saveError} />

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {(['all', 'ATTENDANCE_EVENT', 'TASK_DEADLINE', 'PROKER', 'MANUAL'] as const).map((f) => (
            <button key={f} type="button" onClick={() => handleFilterChange(f)} className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${filter === f ? 'bg-ink text-white' : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'}`}>{f === 'all' ? 'Semua' : typeMeta[f]?.label || f}</button>
          ))}
        </div>
        <div className="flex gap-1 bg-cream-100 rounded-lg p-0.5">
          {[{ m: 'list', i: LayoutList }, { m: 'grid', i: LayoutGrid }, { m: 'both', i: Layers }].map(({ m, i: Icon }) => (
            <button key={m} type="button" onClick={() => handleModeChange(m as ViewMode)} aria-pressed={mode === m} className={`p-2 rounded transition-colors ${mode === m ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><Icon size={14} /></button>
          ))}
        </div>
      </div>

      <div className={`grid gap-6 ${mode === 'both' ? 'lg:grid-cols-2' : 'grid-cols-1'}`}>
        {(mode === 'grid' || mode === 'both') && (
          <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <button type="button" onClick={prevMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-cream-100 text-neutral-600"><ChevronLeft size={16} /></button>
              <h3 className="font-bold text-ink">{monthNames[month - 1]} {year}</h3>
              <button type="button" onClick={nextMonth} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-cream-100 text-neutral-600"><ChevronRight size={16} /></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {dayShort.map((d, i) => <div key={i} className="text-xs font-bold text-neutral-500 py-2">{d}</div>)}
              {cells.map((d, i) => {
                if (d === null) return <div key={i} />;
                const isToday = isCurrentMonth && d === today.getDate();
                const hasEvent = eventDates.has(d);
                const isSelected = selectedDay === d;
                return (
                  <button key={i} type="button" onClick={() => setSelectedDay(isSelected ? null : d)} className={`relative aspect-square flex items-center justify-center text-sm rounded-lg transition-colors ${isToday ? 'bg-primary text-white font-bold' : isSelected ? 'bg-primary-soft text-primary font-bold' : 'text-ink hover:bg-cream-50'}`}>
                    {d}{hasEvent && !isToday && !isSelected && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {(mode === 'list' || mode === 'both') && (
          <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-5">
            {filteredEvents.length === 0 ? (
              <p className="text-sm text-neutral-500 text-center py-6">Tidak ada agenda dalam filter ini.</p>
            ) : (
              <div className="space-y-3">
                {filteredEvents.map((ev) => {
                  const meta = typeMeta[ev.type] || { label: ev.type, color: 'text-neutral-600', bg: 'bg-cream-100' };
                  const d = new Date(ev.eventDate);
                  const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
                  return (
                    <div key={ev.id} className="flex items-start gap-3 px-3 py-2.5 rounded-lg border border-cream-200 hover:border-primary/40 transition-colors">
                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${meta.bg} ${meta.color} whitespace-nowrap`}>{meta.label}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          <span className="text-primary font-mono text-xs mr-1">{timeStr}</span>
                          {ev.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-neutral-500">{d.getDate()} {monthNames[d.getMonth()]} {d.getFullYear()}</span>
                          {ev.bidang ? (
                            <span className="text-[10px] font-semibold text-primary bg-primary-soft px-1.5 py-0.5 rounded">{ev.bidang.name}</span>
                          ) : ev.type === 'MANUAL' ? (
                            <span className="text-[10px] text-neutral-400">Umum</span>
                          ) : null}
                        </div>
                        {ev.description && <p className="text-xs text-neutral-500 mt-0.5">{ev.description}</p>}
                      </div>
                      {ev.type === 'MANUAL' && (
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button type="button" onClick={() => { setEditData({ id: ev.id, title: ev.title, description: ev.description || '', date: ev.eventDate, time: timeStr, bidangId: ev.bidang?.id }); setIsModalOpen(true); }} className="text-xs text-neutral-400 hover:text-primary p-1"><Pencil size={13} /></button>
                          <button type="button" onClick={() => handleDeleteEvent(ev.id)} className="text-xs text-neutral-400 hover:text-primary p-1"><Trash2 size={13} /></button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <AgendaFormModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditData(null); }} onSave={handleSaveAgenda} editData={editData} />
  </div>
  );
}
