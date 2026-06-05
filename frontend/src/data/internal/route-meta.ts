export interface RouteMeta {
  title: string;
  subtitle?: string;
}

export const routeMeta: Record<string, RouteMeta> = {
  '/internal/dashboard': { title: 'Dashboard' },
  '/internal/profil': { title: 'Profil Saya' },
  '/internal/keaktifan': { title: 'Dashboard Keaktifan' },
  '/internal/pengumuman': { title: 'Pengumuman' },
  '/internal/super-admin/users': { title: 'Semua Pengguna' },
  '/internal/super-admin/faculties': { title: 'Fakultas' },
  '/internal/super-admin/faculties/[id]': { title: 'Detail Fakultas' },
  '/internal/super-admin/bidangs': { title: 'Kelola Bidang' },
  '/internal/kader': { title: 'Semua Anggota' },
  '/internal/kader/[id]': { title: 'Detail Anggota', subtitle: 'Profil, Keaktifan, Absensi, Mutabaah & Task' },
  '/internal/bidang': { title: 'Bidang' },
  '/internal/penilaian': { title: 'Penilaian Bulanan' },
  '/internal/penilaian/input': { title: 'Input Penilaian' },
  '/internal/penilaian/kegiatan': { title: 'Daftar Kegiatan' },
  '/internal/penilaian/rekap': { title: 'Rekap MVP' },
  '/internal/mutabaah': { title: 'Mutabaah Yaumiyah' },
  '/internal/mutabaah/input': { title: 'Input Mutabaah' },
  '/internal/absensi': { title: 'Absensi Saya' },
  '/internal/absensi/admin': { title: 'Kelola Absensi' },
  '/internal/absensi/admin/create': { title: 'Buat Event Absensi' },
  '/internal/absensi/admin/[id]': { title: 'Detail Event Absensi' },
  '/internal/proker': { title: 'Proker & Task' },
  '/internal/keuangan': { title: 'Keuangan' },
  '/internal/kalender': { title: 'Kalender' },
};

export function getRouteMeta(pathname: string): RouteMeta {
  // Exact match first
  if (routeMeta[pathname]) return routeMeta[pathname];

  // Try dynamic [id] pattern: replace last segment with [id]
  const segments = pathname.split('/');
  if (segments.length >= 3) {
    const lastSegment = segments[segments.length - 1];
    // Only try pattern match if last segment looks like an ID (not a known static segment)
    const knownStatic = ['admin', 'create', 'input', 'rekap', 'kegiatan', 'users', 'faculties', 'bidangs'];
    if (lastSegment && !knownStatic.includes(lastSegment)) {
      const pattern = [...segments.slice(0, -1), '[id]'].join('/');
      if (routeMeta[pattern]) return routeMeta[pattern];
    }
  }

  return { title: 'Halaman' };
}
