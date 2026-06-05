'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';

import { getMoodById } from '@/data/login-moods';

const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const monthNames = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function getJabatanLabel(jabatan: string, bidang: string | null): string {
  
  switch (jabatan) {
    case 'KETUA':
      return 'Ketua';
    case 'WAKIL_KETUA':
      return 'Wakil Ketua';
    case 'SEKBEND':
      return 'SekBend';
    case 'KEPALA_BIDANG':
      return `Kepala Bidang ${bidang}`;
    case 'WAKIL_KEPALA_BIDANG':
      return `Wakil Kepala Bidang ${bidang}`;
    case 'SEKBEND_BIDANG':
      return `SekBend Bidang ${bidang}`;
    case 'ANGGOTA':
    default:
      return `Anggota Bidang ${bidang}`;
  }
}

export default function HeaderGreeting() {
  const [date, setDate] = useState<string>('');
  const {user} = useAuth();
  const mood = getMoodById(user.currentMood);

  useEffect(() => {
    const now = new Date();
    const formatted = `${dayNames[now.getDay()]}, ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    setDate(formatted);
  }, []);

  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-2">
        Assalamu&apos;alaikum, {user.name} 👋
      </h1>
      <p className="text-sm text-neutral-600 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>
          {getJabatanLabel(user.jabatan, user.bidang)} · LDK ALFATH {user.faculty.shortName}
        </span>
        {mood && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-cream-100 rounded-full text-xs">
            <span>{mood.emoji}</span>
            <span className="font-medium text-ink">{mood.label}</span>
          </span>
        )}
      </p>
      {date && <p className="text-sm text-neutral-500 mt-1">{date}</p>}
    </div>
  );
}

