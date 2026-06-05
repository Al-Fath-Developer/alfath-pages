/**
 * Mock data Mutabaah Yaumiyah — sesuai design spec.
 * 9 item amalan dengan tipe input berbeda + scoring conversion + 24 minggu history.
 */

// ─── Types ──────────────────────────────────────────────────────────────

export type MutabaahItemId =
  | 'shalat_fardhu'
  | 'berjamaah'
  | 'tilawah'
  | 'tahajud'
  | 'dhuha'
  | 'shaum'
  | 'al_matsurat'
  | 'al_kahfi_yasin'
  | 'sedekah';

export type InputType =
  | 'choice_grid'
  | 'radio'
  | 'slider'
  | 'number_grid'
  | 'stepper'
  | 'toggle';

export interface ChoiceOption {
  value: number;
  label: string;
  sublabel?: string;
  emoji?: string;
}

export interface MutabaahItemDef {
  id: MutabaahItemId;
  name: string;
  question: string;
  icon: string;
  inputType: InputType;
  options?: ChoiceOption[];
  min?: number;
  max?: number;
  hint?: string;
  skipOnHaid?: boolean;
  templateId: string;
  toScore: (value: number) => number;
}

export function getTemplateId(itemId: MutabaahItemId): string {
  const def = mutabaahItemDefs.find((d) => d.id === itemId);
  return def?.templateId ?? itemId;
}

export function getItemIdByTemplateId(templateId: string): MutabaahItemId | undefined {
  return mutabaahItemDefs.find((d) => d.templateId === templateId)?.id;
}

// ─── Item Definitions ──────────────────────────────────────────────────

export const mutabaahItemDefs: MutabaahItemDef[] = [
  {
    id: 'shalat_fardhu',
    name: 'Shalat Fardhu',
    question: 'Berapa kali bolong pekan ini?',
    icon: '🕌',
    inputType: 'choice_grid',
    skipOnHaid: true,
    templateId: 'seed-mutabaah-1',
    options: [
      { value: 0, label: '0', sublabel: 'Full', emoji: '😎' },
      { value: 1, label: '1', sublabel: 'kali', emoji: '😔' },
      { value: 2, label: '2', sublabel: 'kali', emoji: '😟' },
      { value: 3, label: '3', sublabel: 'kali', emoji: '😣' },
      { value: 4, label: '4+', sublabel: 'kali', emoji: '💀' },
    ],
    hint: 'Khusus haid: tidak dihitung',
    toScore: (v) => [100, 80, 60, 40, 0][v] ?? 0,
  },

  {
    id: 'berjamaah',
    name: 'Shalat Berjamaah',
    question: 'Rata-rata per hari pekan ini?',
    icon: '🕌',
    inputType: 'radio',
    skipOnHaid: true,
    templateId: 'seed-mutabaah-2',
    options: [
      { value: 0, label: '0 kali' },
      { value: 1, label: '1–2 kali per hari' },
      { value: 2, label: '3–4 kali per hari' },
      { value: 3, label: '5 kali (semua berjamaah)', emoji: '🔥' },
    ],
    toScore: (v) => [0, 50, 75, 100][v] ?? 0,
  },
  {
    id: 'tilawah',
    name: 'Tilawah Al-Quran',
    question: 'Berapa banyak tilawah pekan ini?',
    icon: '☪️',
    inputType: 'radio',
    templateId: 'seed-mutabaah-3',
    options: [
      { value: 0, label: 'Belum sama sekali', emoji: '🤡' },
      { value: 1, label: '< 1 Juz', emoji: '🐦' },
      { value: 2, label: '> 1 Juz', emoji: '🦏' },
    ],
    toScore: (v) => [0, 60, 100][v] ?? 0,
  },
  {
    id: 'tahajud',
    name: 'Shalat Tahajud',
    question: 'Berapa hari pekan ini?',
    icon: '🌙',
    inputType: 'slider',
    skipOnHaid: true,
    templateId: 'seed-mutabaah-4',
    min: 0,
    max: 7,
    toScore: (v) => Math.round(v * (100 / 7)),
  },
  {
    id: 'dhuha',
    name: 'Shalat Dhuha',
    question: 'Berapa hari pekan ini?',
    icon: '🌅',
    inputType: 'number_grid',
    skipOnHaid: true,
    templateId: 'seed-mutabaah-5',
    min: 0,
    max: 7,
    toScore: (v) => Math.round(v * (100 / 7)),
  },
  {
    id: 'shaum',
    name: 'Shaum Sunnah',
    question: 'Berapa hari pekan ini?',
    icon: '🌙',
    inputType: 'stepper',
    skipOnHaid: true,
    templateId: 'seed-mutabaah-6',
    min: 0,
    max: 7,
    hint: 'Senin/Kamis, Ayyamul Bidh, dll. Bukan pengganti shaum wajib.',
    toScore: (v) => Math.round(v * (100 / 7)),
  },
  {
    id: 'al_matsurat',
    name: 'Al-Matsurat',
    question: 'Total kali pekan ini',
    icon: '🤲',
    inputType: 'stepper',
    templateId: 'seed-mutabaah-7',
    min: 0,
    max: 14,
    hint: 'Pagi + sore dihitung semua. Maks 14 (2× sehari × 7 hari).',
    toScore: (v) => Math.round(v * (100 / 14)),
  },
  {
    id: 'al_kahfi_yasin',
    name: 'Al-Kahfi & Yasin',
    question: 'Di hari/malam Jumat pekan ini?',
    icon: '📖',
    inputType: 'radio',
    templateId: 'seed-mutabaah-8',
    options: [
      { value: 0, label: 'Belum sama sekali' },
      { value: 1, label: 'Salah satunya saja' },
      { value: 2, label: 'Keduanya', emoji: '✓' },
    ],
    toScore: (v) => [0, 50, 100][v] ?? 0,
  },
  {
    id: 'sedekah',
    name: 'Sedekah',
    question: 'Sudahkah bersedekah pekan ini?',
    icon: '💸',
    templateId: 'seed-mutabaah-9',
    inputType: 'toggle',
    options: [
      { value: 0, label: 'Belum', emoji: '🙏' },
      { value: 1, label: 'Sudah', emoji: '🫶' },
    ],
    toScore: (v) => (v === 1 ? 100 : 0),
  },
];

// ─── State Types ──────────────────────────────────────────────────────

export type MutabaahValues = Record<MutabaahItemId, number | null>;

export interface RefleksiData {
  beban: string;
  halBaik: string;
  halBuruk: string;
  inginDiperbaiki: string;
  lebihBaik: '' | 'yes' | 'still';
}

export interface MutabaahWeekData {
  id: string; // e.g. "2026-05-19"
  weekRange: string;
  weekStart: string;
  isFilled: boolean;
  isHaid: boolean;
  values: MutabaahValues;
  refleksi: RefleksiData;
  totalScore: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────

export function calcWeekScore(values: MutabaahValues, isHaid: boolean): number {
  const scores: number[] = [];
  mutabaahItemDefs.forEach((def) => {
    if (isHaid && def.skipOnHaid) return;
    const v = values[def.id];
    if (v === null || v === undefined) return;
    scores.push(def.toScore(v));
  });
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function getScoreCategory(score: number): {
  label: string;
  color: string;
  bg: string;
} {
  if (score >= 85) return { label: 'Minggu Baik', color: 'text-green-700', bg: 'bg-green-100' };
  if (score >= 70) return { label: 'Cukup Terisi', color: 'text-blue-700', bg: 'bg-blue-100' };
  if (score >= 50) return { label: 'Perlu Ditingkatkan', color: 'text-yellow-700', bg: 'bg-yellow-100' };
  return { label: 'Mulai Lagi', color: 'text-primary', bg: 'bg-primary-soft' };
}

export function emptyValues(): MutabaahValues {
  return {
    shalat_fardhu: null,
    berjamaah: null,
    tilawah: null,
    tahajud: null,
    dhuha: null,
    shaum: null,
    al_matsurat: null,
    al_kahfi_yasin: null,
    sedekah: null,
  };
}

export function emptyRefleksi(): RefleksiData {
  return {
    beban: '',
    halBaik: '',
    halBuruk: '',
    inginDiperbaiki: '',
    lebihBaik: '',
  };
}

// ─── Period helpers ──────────────────────────────────────────────────

export type Period = '1m' | '3m' | '6m' | '9m';

export const PERIOD_OPTIONS: Array<{ key: Period; label: string; weeks: number }> = [
  { key: '1m', label: '1 Bulan', weeks: 4 },
  { key: '3m', label: '3 Bulan', weeks: 12 },
  { key: '6m', label: '6 Bulan', weeks: 24 },
  { key: '9m', label: '9 Bulan', weeks: 36 },
];

export function getWeeksByPeriod(_period: Period): any[] {
  return [];
}

export function getAvgScore(_weeks: any[]): number {
  return 0;
}

export function getStreak(_weeks: any[]): number {
  return 0;
}

export function getFilledCount(_weeks: any[]): { filled: number; total: number } {
  return { filled: 0, total: 0 };
}
