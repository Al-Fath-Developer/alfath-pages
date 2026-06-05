import { useAuth } from '@/lib/auth-context';

export function useRole() {
  const { user } = useAuth();
  const j = user?.jabatan;
  return {
    isInti: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND',
    isPengurusBidang: j === 'KEPALA_BIDANG' || j === 'WAKIL_KEPALA_BIDANG' || j === 'SEKBEND_BIDANG',
    isAdmin: user?.role === 'FACULTY_ADMIN',
    isPenilai: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND' || j === 'KEPALA_BIDANG' || j === 'WAKIL_KEPALA_BIDANG' || j === 'SEKBEND_BIDANG',
    canEditPengumuman: j === 'KETUA' || j === 'WAKIL_KETUA' || j === 'SEKBEND',
  };
}
