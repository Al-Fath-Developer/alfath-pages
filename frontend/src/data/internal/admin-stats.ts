import type { KeaktifanCategory } from './stats';

export interface AdminDashboardStats {
  totalKaderAktif: { count: number; delta: number };
  pendingVerif: { count: number };
  eventBulanIni: { count: number; weekCount: number };
  rataAktif: { score: number; category: KeaktifanCategory; prevScore: number };
}

export const adminDashboardStats: AdminDashboardStats = {
  totalKaderAktif: { count: 0, delta: 0 },
  pendingVerif: { count: 0 },
  eventBulanIni: { count: 0, weekCount: 0 },
  rataAktif: { score: 0, category: 'KURANG_AKTIF', prevScore: 0 },
};
