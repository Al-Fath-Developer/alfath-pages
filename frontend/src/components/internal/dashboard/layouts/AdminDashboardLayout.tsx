'use client';

import { useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import HeaderGreeting from '@/components/internal/dashboard/HeaderGreeting';
import MoodTimWidget from '@/components/internal/dashboard/MoodTimWidget';
import AdminStatCards from '@/components/internal/dashboard/admin/AdminStatCards';
import AdminPengumumanSection from '@/components/internal/dashboard/admin/AdminPengumumanSection';
import AdminKeaktifanChart from '@/components/internal/dashboard/admin/AdminKeaktifanChart';
import KaderTerbaikWidget from '@/components/internal/dashboard/admin/KaderTerbaikWidget';
import PengumumanNotifCard from '@/components/internal/dashboard/admin/PengumumanNotifCard';
import TimelineTask from '@/components/internal/dashboard/TimelineTask';
import KalenderWidget from '@/components/internal/dashboard/KalenderWidget';
import MutabaahPreview from '@/components/internal/dashboard/MutabaahPreview';
import AgendaTerdekat from '@/components/internal/dashboard/AgendaTerdekat';
import CollapsibleWidget from '@/components/shared/CollapsibleWidget';
import type { AdminDashboardStats } from '@/data/internal/admin-stats';

type AdminTab = 'pengumuman' | 'keaktifan' | 'timeline';

const adminTabs: Array<{ key: AdminTab; label: string }> = [
  { key: 'pengumuman', label: 'Pengumuman' },
  { key: 'keaktifan', label: 'Keaktifan' },
  { key: 'timeline', label: 'Timeline' },
];

interface Props {
  data: any;
  isLoading: boolean;
}

export default function AdminDashboardLayout({ data, isLoading }: Props) {
  const { user } = useAuth();
  const { isInti, isPengurusBidang } = useRole();
  const [adminTab, setAdminTab] = useState<AdminTab>('pengumuman');
  const adminStats = data as AdminDashboardStats | null;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <MoodTimWidget />
      <HeaderGreeting />

      <AdminStatCards
        bidang={isPengurusBidang ? user.bidang : undefined}
        stats={isLoading ? null : adminStats}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="flex gap-1">
            {adminTabs.map((t) => (
              <button key={t.key} type="button" onClick={() => setAdminTab(t.key)}
                className={`text-xs font-semibold px-4 py-2 rounded-lg transition-colors ${adminTab === t.key ? 'bg-ink text-white' : 'bg-white border border-cream-200 text-neutral-600 hover:bg-cream-50'}`}>
                {t.label}
              </button>
            ))}
          </div>
          {adminTab === 'pengumuman' && <AdminPengumumanSection />}
          {adminTab === 'keaktifan' && <AdminKeaktifanChart defaultBidang={isPengurusBidang ? user.bidang ?? undefined : undefined} />}
          {adminTab === 'timeline' && <TimelineTask variant="admin" bidang={isPengurusBidang ? user.bidang ?? undefined : undefined} />}
          <CollapsibleWidget title="Kalender" defaultExpanded={true}>
            <KalenderWidget />
          </CollapsibleWidget>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <KaderTerbaikWidget />
          <PengumumanNotifCard isInti={isInti} stats={isLoading ? null : adminStats} />
          <MutabaahPreview />
          <AgendaTerdekat />
        </div>
      </div>
    </div>
  );
}
