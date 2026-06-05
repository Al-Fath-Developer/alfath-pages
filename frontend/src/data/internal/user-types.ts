import type { MoodId } from '@/data/login-moods';

export type KaderLevel = 'MULA' | 'MUDA' | 'MADYA' | 'PURNA';
export type KaderStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'ALUMNI' | 'RESIGNED';
export type KaderJabatan =
  | 'KETUA' | 'WAKIL_KETUA' | 'SEKBEND'
  | 'KEPALA_BIDANG' | 'WAKIL_KEPALA_BIDANG' | 'SEKBEND_BIDANG'
  | 'ANGGOTA';
export type UserRole = 'SUPER_ADMIN' | 'FACULTY_ADMIN' | 'MENTOR' | 'KADER';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  faculty: { id: string; name: string; shortName: string };
  bidang: string | null;
  role: UserRole;
  level: KaderLevel;
  status: KaderStatus;
  jabatan: KaderJabatan;
  currentMood: MoodId;
  angkatan: number;
}

export const defaultKader: CurrentUser = {
  id: '',
  name: '',
  email: '',
  faculty: { id: '', name: '', shortName: '' },
  bidang: null,
  role: 'KADER',
  level: 'MULA',
  status: 'ACTIVE',
  jabatan: 'ANGGOTA',
  currentMood: 'happy',
  angkatan: 0,
};

export function getCurrentUser(): CurrentUser {
  return defaultKader;
}

export function setMockRole(_role: string) {}
