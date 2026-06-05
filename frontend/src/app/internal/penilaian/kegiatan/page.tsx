import { ClipboardList, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function KegiatanPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="max-w-lg mx-auto text-center py-16">
        <span className="text-5xl block mb-6">
          <ClipboardList className="text-primary mx-auto" size={48} />
        </span>
        <h1 className="text-2xl md:text-3xl font-bold text-ink mb-3">
          Kelola Kegiatan
        </h1>
        <p className="text-neutral-500 mb-6">
          Kegiatan penilaian dikelola melalui halaman Absensi Kegiatan.
          Setiap event absensi yang dibuat akan otomatis menjadi daftar kegiatan penilaian.
        </p>
        <Link
          href="/internal/absensi/admin"
          className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors"
        >
          <ExternalLink size={14} />
          Buka Absensi Kegiatan
        </Link>
      </div>
    </div>
  );
}
