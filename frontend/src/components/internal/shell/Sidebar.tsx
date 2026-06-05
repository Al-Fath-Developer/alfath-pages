'use client';

import {useAuth} from '@/lib/auth-context';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  HandHeart,
  ClipboardList,
  Calendar,
  Target,
  FileText,
  Users,
  LogOut,
  TrendingUp,
  FolderKanban,
  Wallet,
  Star,
  Megaphone,
  User,
} from 'lucide-react';


// Maps faculty IDs to their accent colors for sidebar highlighting.
// Expected keys: 'informatika', 'teknik-elektro', 'rekayasa-industri', 'ekonomi-bisnis', 
// 'komunikasi-ilsos', 'industri-kreatif', 'ilmu-terapan'.
const facultyAccent: Record<string, string> = {
  'informatika': '#F5C518',
  'teknik-elektro': '#1E3A8A',
  'rekayasa-industri': '#15803D',
  'ekonomi-bisnis': '#3B82F6',
  'komunikasi-ilsos': '#7C3AED',
  'industri-kreatif': '#F97316',
  'ilmu-terapan': '#84CC16',
};

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  disabled?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

function getNavGroups(role: string, jabatan: string, bidang: string | null): NavGroup[] {
  // SUPER_ADMIN — Global access, all faculties
  if (role === 'SUPER_ADMIN') {
    return [
      {
        label: 'Overview',
        items: [
          { label: 'Dashboard', href: '/internal/dashboard', icon: LayoutDashboard },
          { label: 'Kalender', href: '/internal/kalender', icon: Calendar },
        ],
      },
      {
        label: 'Manajemen Global',
        items: [
          { label: 'Semua Pengguna', href: '/internal/super-admin/users', icon: Users },
          { label: 'Fakultas', href: '/internal/super-admin/faculties', icon: FolderKanban },
        ],
      },
    ];
  }

  const isInti = jabatan === 'KETUA' || jabatan === 'WAKIL_KETUA' || jabatan === 'SEKBEND';

  // 1. Kondisi Khusus: Admin Fakultas
  if (role === 'FACULTY_ADMIN' && isInti) {
    return [
      {
        label: 'Overview',
        items: [
          { label: 'Dashboard', href: '/internal/dashboard', icon: LayoutDashboard },
          { label: 'Profil Saya', href: '/internal/profil', icon: User },
          { label: 'Keaktifan', href: '/internal/keaktifan', icon: TrendingUp },
          { label: 'Pengumuman', href: '/internal/pengumuman', icon: Megaphone },
          { label: 'Kalender', href: '/internal/kalender', icon: Calendar },
        ],
      },
      {
        label: 'Anggota',
        items: [
          { label: 'Semua Anggota', href: '/internal/kader', icon: Users },
          { label: 'Bidang', href: '/internal/bidang', icon: FolderKanban },
          { label: 'Penilaian', href: '/internal/penilaian', icon: Star },
        ],
      },
      {
        label: 'Pembinaan',
        items: [
          { label: 'Absensi Kegiatan', href: '/internal/absensi/admin', icon: ClipboardList },
          { label: 'Mutabaah Yaumiyah', href: '/internal/mutabaah', icon: HandHeart },
        ],
      },
      {
        label: 'Program Kerja',
        items: [
          { label: 'Proker & Task', href: '/internal/proker', icon: Target },
        ],
      },
      {
        label: 'Organisasi',
        items: [
          { label: 'Keuangan', href: '/internal/keuangan', icon: Wallet },
        ],
      },
      {
        label: 'Komunitas',
        items: [
          { label: 'CMS Artikel', href: '#', icon: FileText, disabled: true },
          { label: 'Kolaborasi', href: '#', icon: Users, disabled: true },
        ],
      },
    ];
  }

  // Pengurus Bidang (KEPALA_BIDANG, WAKIL_KEPALA_BIDANG, SEKBEND_BIDANG — setara)
  if (role === 'FACULTY_ADMIN' && (jabatan === 'KEPALA_BIDANG' || jabatan === 'WAKIL_KEPALA_BIDANG' || jabatan === 'SEKBEND_BIDANG')) {
    return [
      {
        label: 'Overview',
        items: [
          { label: 'Dashboard', href: '/internal/dashboard', icon: LayoutDashboard },
          { label: 'Profil Saya', href: '/internal/profil', icon: User },
          { label: 'Keaktifan', href: '/internal/keaktifan', icon: TrendingUp },
          { label: 'Pengumuman', href: '/internal/pengumuman', icon: Megaphone },
          { label: 'Kalender', href: '/internal/kalender', icon: Calendar },
        ],
      },
      {
        label: 'Anggota',
        items: [
          { label: 'Anggota Bidang', href: bidang ? `/internal/kader?bidang=${encodeURIComponent(bidang)}` : '/internal/kader', icon: Users },
          { label: 'Penilaian', href: '/internal/penilaian', icon: Star },
        ],
      },
      {
        label: 'Pembinaan',
        items: [
          { label: 'Absensi Kegiatan', href: '/internal/absensi/admin', icon: ClipboardList },
          { label: 'Mutabaah Yaumiyah', href: '/internal/mutabaah', icon: HandHeart },
        ],
      },
      {
        label: 'Program Kerja',
        items: [
          { label: 'Proker & Task', href: '/internal/proker', icon: Target },
        ],
      },
      {
        label: 'Organisasi',
        items: [
          { label: 'Keuangan', href: '/internal/keuangan', icon: Wallet },
        ],
      },
    ];
  }

  // KADER
  return [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/internal/dashboard', icon: LayoutDashboard },
        { label: 'Profil Saya', href: '/internal/profil', icon: User },
        { label: 'Keaktifan', href: '/internal/keaktifan', icon: TrendingUp },
        { label: 'Pengumuman', href: '/internal/pengumuman', icon: Megaphone },
        { label: 'Kalender', href: '/internal/kalender', icon: Calendar },
      ],
    },
    {
      label: 'Pembinaan',
      items: [
        { label: 'Absensi', href: '/internal/absensi', icon: ClipboardList },
        { label: 'Mutabaah Yaumiyah', href: '/internal/mutabaah', icon: HandHeart },
      ],
    },
    {
      label: 'Tugas',
      items: [
        { label: 'Task Saya', href: '/internal/proker', icon: Target },
      ],
    },
    {
      label: 'Organisasi',
      items: [
        { label: 'Penilaian', href: '/internal/penilaian', icon: Star },
        { label: 'Keuangan', href: '/internal/keuangan', icon: Wallet },
      ],
    },
  ];
}

interface SidebarProps {
  onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const {user, logout} = useAuth();
  const navGroups = getNavGroups(user.role, user.jabatan, user.bidang);

  return (
    <aside className="flex flex-col w-64 bg-[#c82b39] text-white shadow-[4px_0_16px_rgba(0,0,0,0.1)] h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 py-5">
        <Link
          href="/internal/dashboard"
          className="flex items-center gap-2"
          onClick={onNavigate}
        >
          <Image
            src="/AL-FATH.png"
            alt="Logo AL-FATH"
            width={32}
            height={32}
            className="object-contain"
          />
          <span className="font-bold text-base text-white tracking-tight">AL-FATH</span>
        </Link>
        <p
          className="text-[12px] text-white font-bold tracking-wider mt-1 ml-10 px-2 py-0.2 rounded-[5px] inline-block"
          style={{ backgroundColor: facultyAccent[user.faculty.id] || '#F5C518' }}
        >
          {user.faculty?.shortName ?? ''}
        </p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 sidebar-scroll">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-6">
            <h3 className="px-6 mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white/50">
              {group.label}
            </h3>
            <ul>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                if (item.disabled) {
                  return (
                    <li key={item.label}>
                      <span className="flex items-center gap-3 px-6 py-2.5 text-sm text-white/40 cursor-not-allowed">
                        <Icon size={18} />
                        {item.label}
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 px-6 py-2.5 text-sm transition-colors relative ${
                        isActive
                          ? 'bg-white/15 text-white font-semibold'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-0 bottom-0 w-0.5 bg-white"
                        />
                      )}
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer — Logout */}
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 w-full px-2 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </aside>
  );
}

