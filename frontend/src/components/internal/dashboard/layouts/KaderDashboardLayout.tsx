'use client';

import HeaderGreeting from '@/components/internal/dashboard/HeaderGreeting';
import MoodTimWidget from '@/components/internal/dashboard/MoodTimWidget';
import StatCards from '@/components/internal/dashboard/StatCards';
import MotivasiState from '@/components/internal/dashboard/MotivasiState';
import TimelineTask from '@/components/internal/dashboard/TimelineTask';
import KalenderWidget from '@/components/internal/dashboard/KalenderWidget';
import MutabaahPreview from '@/components/internal/dashboard/MutabaahPreview';
import NotifTindakan from '@/components/internal/dashboard/NotifTindakan';
import PengumumanCard from '@/components/internal/dashboard/PengumumanCard';
import AgendaTerdekat from '@/components/internal/dashboard/AgendaTerdekat';
import KaderTerbaikWidget from '@/components/internal/dashboard/admin/KaderTerbaikWidget';
import CollapsibleWidget from '@/components/shared/CollapsibleWidget';
import type { DashboardStats, KeaktifanCategory } from '@/data/internal/stats';

interface Props {
  data: any;
  isLoading: boolean;
}

export default function KaderDashboardLayout({ data, isLoading }: Props) {
  const kaderStats = data as DashboardStats | null;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <MoodTimWidget />
      <HeaderGreeting />
      <StatCards stats={isLoading ? null : kaderStats} />
      <MotivasiState category={(kaderStats?.keaktifan?.category ?? 'AKTIF') as KeaktifanCategory} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <TimelineTask variant="kader" />
          <CollapsibleWidget title="Kalender" defaultExpanded={true}><KalenderWidget /></CollapsibleWidget>
          <CollapsibleWidget title="Agenda Terdekat" defaultExpanded={true}><AgendaTerdekat /></CollapsibleWidget>
        </div>
        <div className="space-y-6">
          <KaderTerbaikWidget />
          <CollapsibleWidget title="Pengumuman" defaultExpanded={true}><PengumumanCard /></CollapsibleWidget>
          <CollapsibleWidget title="Perlu Tindakan" defaultExpanded={true}><NotifTindakan /></CollapsibleWidget>
          <MutabaahPreview />
        </div>
      </div>
    </div>
  );
}
