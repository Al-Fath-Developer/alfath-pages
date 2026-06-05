'use client';

import { Calendar } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { useApi } from '@/lib/use-api';

const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatDate(d: Date): string {
  const now = new Date();
  const diff = Math.round((d.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  return `${d.getDate()} ${monthShort[d.getMonth()]}`;
}

function getTypeColor(type: string): string {
  switch (type) {
    case 'ATTENDANCE_EVENT': return 'bg-blue-500';
    case 'TASK_DEADLINE': return 'bg-yellow-500';
    case 'PROKER': return 'bg-primary';
    default: return 'bg-green-500';
  }
}

export default function AgendaTerdekat() {
  const now = new Date();
  const { data: apiEvents } = useApi<any[]>(
    `/api/kalender?month=${now.getMonth()+1}&year=${now.getFullYear()}`
  );

  const events = useMemo(() => {
    if (!apiEvents) return [];
    return (apiEvents as any[])
      .filter((e: any) => {
        const d = new Date(e.eventDate);
        const diff = (d.getTime() - now.getTime()) / (24 * 60 * 60 * 1000);
        return diff >= 0 && diff <= 7;
      })
      .sort((a: any, b: any) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())
      .slice(0, 5)
      .map((e: any) => ({ ...e, date: new Date(e.eventDate) }));
  }, [apiEvents]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100">
        <h2 className="font-bold text-ink flex items-center gap-2"><Calendar size={16} className="text-primary" />Agenda Terdekat</h2>
      </div>
      <div className="px-5 py-4">
        {events.length === 0 ? (
          <p className="text-sm text-neutral-500 text-center py-3">Tidak ada agenda dalam 7 hari ke depan.</p>
        ) : (
          <ul className="space-y-3">
            {events.map((ev: any) => (
              <li key={ev.id} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-12 text-center"><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">{formatDate(ev.date)}</p></div>
                <div className="flex items-start gap-2 flex-1 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${getTypeColor(ev.type)}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink leading-snug font-medium">{ev.title}</p>
                    {ev.description && <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">{ev.description}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="px-5 py-3 border-t border-cream-100 text-right">
        <Link href="/internal/kalender" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Semua →</Link>
      </div>
    </div>
  );
}
