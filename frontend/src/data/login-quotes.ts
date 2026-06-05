/**
 * Pool quote untuk halaman login.
 * Random per page load — dipakai di QuoteCard.
 *
 * Catatan: Konten religi sebaiknya divalidasi tim Keislaman sebelum production.
 */

export type QuoteType = 'quran' | 'hadist';

export interface LoginQuote {
  type: QuoteType;
  text: string;
  source: string;
}

export const loginQuotes: LoginQuote[] = [
  // ─── Ayat Quran ────────────────────────────────────────────────────────
  {
    type: 'quran',
    text: 'Sesungguhnya bersama kesulitan ada kemudahan.',
    source: 'QS. Al-Insyirah: 6',
  },
  {
    type: 'quran',
    text: 'Dan Dia bersama kamu di mana saja kamu berada.',
    source: 'QS. Al-Hadid: 4',
  },
  {
    type: 'quran',
    text: 'Maka ingatlah kepada-Ku, niscaya Aku ingat kepadamu.',
    source: 'QS. Al-Baqarah: 152',
  },
  {
    type: 'quran',
    text: 'Janganlah kamu berputus asa dari rahmat Allah.',
    source: 'QS. Yusuf: 87',
  },
  {
    type: 'quran',
    text: 'Sesungguhnya Allah bersama orang-orang yang sabar.',
    source: 'QS. Al-Baqarah: 153',
  },

  // ─── Hadist ────────────────────────────────────────────────────────────
  {
    type: 'hadist',
    text: 'Mukmin yang kuat lebih dicintai Allah daripada mukmin yang lemah.',
    source: 'HR. Muslim',
  },
  {
    type: 'hadist',
    text: 'Senyummu di hadapan saudaramu adalah sedekah.',
    source: 'HR. Tirmidzi',
  },
  {
    type: 'hadist',
    text: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi orang lain.',
    source: 'HR. Ahmad',
  },
  {
    type: 'hadist',
    text: 'Barangsiapa menempuh jalan untuk mencari ilmu, Allah mudahkan jalan ke surga.',
    source: 'HR. Muslim',
  },
  {
    type: 'hadist',
    text: 'Allah tidak melihat rupa dan harta kalian, tetapi melihat hati dan amal kalian.',
    source: 'HR. Muslim',
  },
];

/**
 * Ambil random quote dari pool.
 * Dipanggil client-side di useEffect supaya tidak ada hydration mismatch.
 */
export function getRandomQuote(): LoginQuote {
  return loginQuotes[Math.floor(Math.random() * loginQuotes.length)];
}
