export type KaderJabatan =
  | 'KETUA'
  | 'WAKIL_KETUA'
  | 'SEKBEND'
  | 'KEPALA_BIDANG'
  | 'WAKIL_KEPALA_BIDANG'
  | 'SEKBEND_BIDANG'
  | 'ANGGOTA';

export type KaderLevel = 'MULA' | 'MUDA' | 'MADYA' | 'PURNA';
export type KaderStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'ALUMNI' | 'RESIGNED';

export interface KaderListItem {
  id: string;
  name: string;
  nim: string;
  jurusan: string;
  noKontak: string;
  bidang: string;
  jabatan: KaderJabatan;
  level: KaderLevel;
  status: KaderStatus;
  keaktifan: number;
  angkatan: number;
  email: string;
}

export const kaderList: KaderListItem[] = [];

export interface BidangData {
  id: string;
  name: string;
  kepalaId: string | null;
  kepalaName: string | null;
  wakilId: string | null;
  wakilName: string | null;
  sekbendId: string | null;
  sekbendName: string | null;
  jumlahAnggota: number;
}

export const bidangList: BidangData[] = [];
