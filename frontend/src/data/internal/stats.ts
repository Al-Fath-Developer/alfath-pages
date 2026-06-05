export type KeaktifanCategory = 'SANGAT_AKTIF' | 'AKTIF' | 'CUKUP_AKTIF' | 'KURANG_AKTIF';

export interface DashboardStats {
  keaktifan: { score: number; category: KeaktifanCategory; delta: number };
  absensi: { hadir: number; total: number; percentage: number };
  mutabaah: { filled: number; max: number; percentage: number };
  task: { done: number; total: number; percentage: number };
}

export interface MonthlyHistory {
  month: string;
  year: number;
  score: number;
  category: KeaktifanCategory;
}

export interface Motivasi {
  emoji: string;
  headline: string;
  body: string;
}

export const dashboardStats: DashboardStats = {
  keaktifan: { score: 0, category: 'KURANG_AKTIF', delta: 0 },
  absensi: { hadir: 0, total: 1, percentage: 0 },
  mutabaah: { filled: 0, max: 4, percentage: 0 },
  task: { done: 0, total: 1, percentage: 0 },
};

export const monthlyHistory: MonthlyHistory[] = [];

export function getCategoryLabel(cat: KeaktifanCategory): string {
  switch (cat) {
    case 'SANGAT_AKTIF': return 'Sangat Aktif';
    case 'AKTIF': return 'Aktif';
    case 'CUKUP_AKTIF': return 'Cukup Aktif';
    case 'KURANG_AKTIF': return 'Kurang Aktif';
  }
}

export function getCategoryColor(cat: KeaktifanCategory): string {
  switch (cat) {
    case 'SANGAT_AKTIF': return 'text-green-600';
    case 'AKTIF': return 'text-blue-600';
    case 'CUKUP_AKTIF': return 'text-yellow-600';
    case 'KURANG_AKTIF': return 'text-primary';
  }
}

export function getCategoryDot(cat: KeaktifanCategory): string {
  switch (cat) {
    case 'SANGAT_AKTIF': return 'bg-green-500';
    case 'AKTIF': return 'bg-blue-500';
    case 'CUKUP_AKTIF': return 'bg-yellow-500';
    case 'KURANG_AKTIF': return 'bg-primary';
  }
}

export function getMotivasi(cat: KeaktifanCategory, name: string): Motivasi {
  switch (cat) {
    case 'SANGAT_AKTIF': return { emoji: '🌟', headline: `Masya Allah, ${name}!`, body: 'Kamu Sangat Aktif bulan ini. Pertahankan konsistensimu ya.' };
    case 'AKTIF': return { emoji: '💪', headline: `Konsisten sudah bagus, ${name}.`, body: 'Tingkatkan mutabaah pekan ini supaya bisa naik level.' };
    case 'CUKUP_AKTIF': return { emoji: '🌱', headline: `Kamu sudah melangkah, ${name}.`, body: 'Sedikit lagi lebih rajin menghadiri kajian dan isi mutabaah ya.' };
    case 'KURANG_AKTIF': return { emoji: '🤲', headline: `Setiap hari adalah kesempatan baru, ${name}.`, body: 'Mulai dari isi mutabaah pekan ini dan hadir di kajian terdekat.' };
  }
}
