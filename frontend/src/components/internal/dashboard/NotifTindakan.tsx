'use client';

import { Bell, Loader2 } from 'lucide-react';
import Link from 'next/link';

import { useApi } from '@/lib/use-api';

interface ActionItem {
  id: string;
  text: string;
  href: string;
  ctaLabel: string;
}

export default function NotifTindakan() {
  const { data, isLoading } = useApi<any>('/api/mutabaah/week');
  const { data: tlData } = useApi<any>('/api/dashboard/timeline');

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={24} />
      </div>
    );
  }

  const entry = data?.entry;
  const timelineItems = (tlData ?? []) as any[];
  const todayTasks = timelineItems.filter((t: any) => t.kind === 'task_own' && t.daysOffset <= 0 && t.status !== 'DONE').length;
  const actions: ActionItem[] = [];

  if (!entry) {
    actions.push({
      id: 'a1',
      text: 'Mutabaah pekan ini belum diisi',
      href: '/internal/mutabaah/input',
      ctaLabel: 'Isi Sekarang →',
    });
  }

  if (todayTasks > 0) {
    actions.push({
      id: 'a2',
      text: todayTasks === 1 ? '1 task deadline hari ini' : `${todayTasks} task deadline hari ini atau overdue`,
      href: '/internal/proker',
      ctaLabel: 'Lihat Task →',
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink flex items-center gap-2"><Bell size={16} className="text-primary" />Perlu Tindakanmu</h2></div>
      <div className="px-5 py-4">
        {actions.length === 0 ? (
          <div className="text-center py-3">
            <p className="text-sm font-bold text-ink mb-0.5">Semua Beres</p>
            <p className="text-xs text-neutral-500">Tidak ada yang perlu ditindaklanjuti.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {actions.map((a) => (
              <div key={a.id} className="flex items-start gap-2.5">
                <span className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0"><p className="text-sm text-ink mb-1">{a.text}</p><Link href={a.href} className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">{a.ctaLabel}</Link></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
