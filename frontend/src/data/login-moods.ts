/**
 * Daftar 7 mood yang bisa dipilih user saat login.
 * Wajib pilih (per spec) — tidak ada default value.
 */

export type MoodId =
  | 'happy'
  | 'okay'
  | 'sick'
  | 'sad'
  | 'tired'
  | 'frustrated'
  | 'sleepy';

export interface Mood {
  id: MoodId;
  emoji: string;
  label: string;
  tooltip: string;
}

export const moods: Mood[] = [
  {
    id: 'happy',
    emoji: '😁',
    label: 'Bahagia',
    tooltip: 'Hari ini terasa ringan dan menyenangkan.',
  },
  {
    id: 'okay',
    emoji: '🙂',
    label: 'Biasa Saja',
    tooltip: 'Berjalan seperti biasa, tidak ada yang spesial.',
  },
  {
    id: 'sick',
    emoji: '🤒',
    label: 'Kurang Sehat',
    tooltip: 'Lagi nggak fit, butuh istirahat.',
  },
  {
    id: 'sad',
    emoji: '😭',
    label: 'Sedih',
    tooltip: 'Sedang ada yang berat di hati.',
  },
  {
    id: 'tired',
    emoji: '🫩',
    label: 'Lelah',
    tooltip: 'Capek dan butuh ruang sejenak.',
  },
  {
    id: 'frustrated',
    emoji: '😤',
    label: 'Kesal',
    tooltip: 'Lagi banyak hal yang bikin frustrasi.',
  },
  {
    id: 'sleepy',
    emoji: '😴',
    label: 'Mengantuk',
    tooltip: 'Belum cukup tidur, butuh istirahat.',
  },
];

export function getMoodById(id: MoodId | null): Mood | null {
  if (!id) return null;
  return moods.find((m) => m.id === id) ?? null;
}
