import { type TaskStatus } from './task-types';

export interface ProkerDetail {
  id: string;
  title: string;
  bidang: string;
  pic: string;
  jenisKegiatan: string;
  jenisPeserta: string;
  tempat: string;
  waktu: string;
  jadwal: string[];
  dana: string;
  latarBelakang: string;
  masalah: string;
  deskripsi: string;
  indikator: string[];
  dampak: string[];
  startDate: string;
  endDate: string;
  totalTasks: number;
  doneTasks: number;
  progress: number;
}

export interface ProkerTask {
  id: string;
  title: string;
  prokerTitle: string;
  status: TaskStatus;
  daysOffset: number;
  isMine: boolean;
  assignedTo: string;
}

export const prokers: ProkerDetail[] = [];
export const myTasks: ProkerTask[] = [];

export const allBidang = ['Semua', 'Inti', 'Syiar', 'Media', 'Kaderisasi', 'Semua Bidang'];
export const allJenisKegiatan = ['Semua', 'Pembinaan Anggota / Internal', 'Kegiatan Kolaborasi', 'Pengabdian Masyarakat / Eksternal'];
