'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Menu, LogOut, User as UserIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import { useApi } from '@/lib/use-api';
import { getRouteMeta } from '@/data/internal/route-meta';
import AvatarWithMood from './AvatarWithMood';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export default function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const pathname = usePathname();
  const [isAvatarOpen, setIsAvatarOpen] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);

  const { user, logout } = useAuth();
  const { data: notifications = [] } = useApi<any[]>('/api/pengumuman/notifications');

  const avatarRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const meta = getRouteMeta(pathname);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setIsAvatarOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setIsBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifItems = (notifications as any[]) ?? [];

  return (
    <header className="sticky top-0 z-30 bg-white shadow-[0_2px_8px_rgba(26,0,5,0.06)]">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        {/* Left — hamburger + title */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={onOpenMobileMenu} aria-label="Buka menu" className="lg:hidden w-9 h-9 flex items-center justify-center text-ink hover:bg-cream-50 rounded-lg transition-colors">
            <Menu size={20} />
          </button>
          <div>
            <h1 className="text-base md:text-lg font-bold text-ink leading-tight">{meta.title}</h1>
            {meta.subtitle && <p className="text-xs text-neutral-500">{meta.subtitle}</p>}
          </div>
        </div>

        {/* Right — bell + avatar */}
        <div className="flex items-center gap-3">
          {/* Bell */}
          <div ref={bellRef} className="relative">
            <button type="button" onClick={() => { setIsBellOpen((v) => !v); setIsAvatarOpen(false); }} aria-label="Notifikasi" aria-expanded={isBellOpen}
              className="relative w-9 h-9 flex items-center justify-center text-ink hover:bg-cream-50 rounded-lg transition-colors">
              <Bell size={18} />
              {notifItems.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                  {notifItems.length}
                </span>
              )}
            </button>

            <AnimatePresence>
              {isBellOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-cream-200 overflow-hidden" role="menu">
                  <div className="px-4 py-3 border-b border-cream-200"><h3 className="font-bold text-sm text-ink">Notifikasi</h3></div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifItems.length === 0 ? (
                      <div className="px-4 py-6 text-center"><p className="text-sm text-neutral-500">Tidak ada notifikasi baru.</p></div>
                    ) : (
                      notifItems.map((n: any) => (
                        <div key={n.id} className="px-4 py-3 border-b border-cream-100 last:border-b-0 hover:bg-cream-50 cursor-pointer transition-colors">
                          <p className="text-sm text-ink">{n.text}</p>
                          <p className="text-xs text-neutral-500 mt-0.5">{n.time}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2 border-t border-cream-200 text-center">
                    <Link href="/internal/pengumuman" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat semua notifikasi</Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Avatar */}
          <div ref={avatarRef} className="relative">
            <button type="button" onClick={() => { setIsAvatarOpen((v) => !v); setIsBellOpen(false); }} aria-label="Menu profil" aria-expanded={isAvatarOpen}
              className="flex items-center gap-2 hover:bg-cream-50 rounded-lg p-1 transition-colors">
              <AvatarWithMood name={user.name} moodId={user.currentMood} size="md" />
            </button>

            <AnimatePresence>
              {isAvatarOpen && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-cream-200 overflow-hidden" role="menu">
                  <div className="px-4 py-3 border-b border-cream-200">
                    <p className="font-bold text-sm text-ink">{user.name}</p>
                    <p className="text-xs text-neutral-500">{user.role} · {user.faculty.shortName}</p>
                    <p className="text-xs text-neutral-500">Bidang {user.bidang} · Level {user.level}</p>
                  </div>
                  <div className="py-1">
                    <Link href="/internal/profil" className="flex items-center gap-3 w-full px-4 py-2 text-sm text-ink hover:bg-cream-50 transition-colors">
                      <UserIcon size={16} /> Profil Saya
                    </Link>
                    <button type="button" onClick={logout}
                      className="flex items-center gap-3 w-full px-4 py-2 text-sm text-ink hover:bg-cream-50 transition-colors border-t border-cream-100">
                      <LogOut size={16} /> Keluar
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
