export type KeuanganType = 'INCOME' | 'EXPENSE';
export type KeuanganStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface KeuanganEntry {
  id: string;
  title: string;
  description?: string;
  amount: number;
  type: KeuanganType;
  status: KeuanganStatus;
  bidang: string;
  proker?: string;
  submittedBy: string;
  approvedBy?: string;
  submittedAt: string;
  approvedAt?: string;
  proofUrl?: string;
  rejectionNote?: string;
}

export const keuanganEntries: KeuanganEntry[] = [];
export const allBidang: string[] = [];
export const allTipe: string[] = ['INCOME', 'EXPENSE'];
export const allStatus: string[] = ['PENDING', 'APPROVED', 'REJECTED'];

export const statusLabel: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Menunggu', cls: 'bg-yellow-100 text-yellow-700' },
  APPROVED: { label: 'Disetujui', cls: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'Ditolak', cls: 'bg-primary-soft text-primary' },
};

export function getKeuanganSummary(entries: KeuanganEntry[]) {
  const approved = entries.filter((e) => e.status === 'APPROVED');
  const income = approved.filter((e) => e.type === 'INCOME').reduce((s, e) => s + e.amount, 0);
  const expense = approved.filter((e) => e.type === 'EXPENSE').reduce((s, e) => s + e.amount, 0);
  return { balance: income - expense, totalIncome: income, totalExpense: expense };
}

export function formatRupiah(n: number): string {
  return 'Rp ' + Math.abs(n).toLocaleString('id-ID');
}
