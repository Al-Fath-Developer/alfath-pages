'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, FolderKanban, Plus } from 'lucide-react';

import { useAuth } from '@/lib/auth-context';
import HeaderGreeting from '@/components/internal/dashboard/HeaderGreeting';
import MoodTimWidget from '@/components/internal/dashboard/MoodTimWidget';

export default function SuperAdminDashboard() {
  const { accessToken } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalFaculties: 0, totalBidangs: 0 });
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    const headers = { Authorization: `Bearer ${accessToken}` };
    Promise.all([
      fetch('http://localhost:3001/api/super-admin/stats', { headers }).then((r) => r.json()),
      fetch('http://localhost:3001/api/super-admin/users', { headers }).then((r) => r.json()),
    ]).then(([s, users]) => {
      setStats(s);
      setRecentUsers((users || []).slice(0, 5));
    });
  }, [accessToken]);

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <HeaderGreeting />
      <MoodTimWidget />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/internal/super-admin/users" className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3"><Users size={14} /> Total Pengguna</div>
          <div className="flex items-baseline justify-between mb-2"><span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">{stats.totalUsers}</span></div>
          <p className="text-xs text-neutral-500">Kelola pengguna lintas fakultas</p>
        </Link>
        <Link href="/internal/super-admin/faculties" className="bg-white rounded-xl p-5 shadow-sm border border-cream-100 hover:border-primary/40 hover:shadow-card-hover transition-all group">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3"><FolderKanban size={14} /> Fakultas</div>
          <div className="flex items-baseline justify-between mb-2"><span className="text-3xl font-bold text-ink group-hover:text-primary transition-colors">{stats.totalFaculties}</span></div>
          <p className="text-xs text-neutral-500">Termasuk bidang per fakultas</p>
        </Link>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/internal/super-admin/users" className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"><Plus size={14} /> Tambah User</Link>
        <Link href="/internal/super-admin/faculties" className="inline-flex items-center gap-1.5 border border-cream-200 font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-cream-50 transition-colors text-ink"><Plus size={14} /> Tambah Fakultas</Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100"><h2 className="font-bold text-ink flex items-center gap-2"><Users size={16} className="text-primary" /> Pengguna Terbaru</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-cream-100 bg-cream-50"><th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Nama</th><th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Email</th><th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Role</th><th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Status</th></tr></thead>
            <tbody>
              {recentUsers.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-neutral-500">Memuat...</td></tr>
              ) : recentUsers.map((u: any) => (
                <tr key={u.id} className="border-b border-cream-100 hover:bg-cream-50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-ink">{u.name}</td>
                  <td className="px-4 py-3 text-neutral-600">{u.email}</td>
                  <td className="px-4 py-3"><span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${u.roles?.[0]?.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700' : u.roles?.[0]?.role === 'FACULTY_ADMIN' ? 'bg-blue-100 text-blue-700' : 'bg-neutral-100 text-neutral-700'}`}>{u.roles?.[0]?.role || 'KADER'}</span></td>
                  <td className="px-4 py-3"><span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${u.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-cream-100 text-right"><Link href="/internal/super-admin/users" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Semua Pengguna</Link></div>
      </div>
    </div>
  );
}
