import type { ProkerDetail } from '@/data/internal/proker-data';

interface ProkerDetailSectionProps {
  proker: ProkerDetail;
}

export default function ProkerDetailSection({ proker }: ProkerDetailSectionProps) {
  return (
    <div className="mt-5 pt-5 border-t border-cream-100 space-y-5">
      {/* Latar Belakang */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Latar Belakang</h3>
        <p className="text-sm text-neutral-600 leading-relaxed">{proker.latarBelakang}</p>
      </section>

      {/* Deskripsi */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Deskripsi</h3>
        <p className="text-sm text-neutral-600 leading-relaxed">{proker.deskripsi}</p>
      </section>

      {/* Indikator Keberhasilan */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Indikator Keberhasilan</h3>
        <ol className="list-decimal list-inside space-y-1.5">
          {proker.indikator.map((item, i) => (
            <li key={i} className="text-sm text-neutral-600 leading-relaxed pl-1">{item}</li>
          ))}
        </ol>
      </section>

      {/* Dampak yang Diharapkan */}
      <section>
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Dampak yang Diharapkan</h3>
        <ol className="list-decimal list-inside space-y-1.5">
          {proker.dampak.map((item, i) => (
            <li key={i} className="text-sm text-neutral-600 leading-relaxed pl-1">{item}</li>
          ))}
        </ol>
      </section>

      {/* Time & Budget */}
      <section className="flex gap-4 flex-wrap">
        {proker.pic && (
          <div className="bg-cream-50 rounded-lg px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">PIC</p>
            <p className="text-sm font-semibold text-ink">{proker.pic}</p>
          </div>
        )}
        <div className="bg-cream-50 rounded-lg px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Waktu</p>
          <p className="text-sm font-semibold text-ink">{proker.waktu}</p>
        </div>
        <div className="bg-cream-50 rounded-lg px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Tempat</p>
          <p className="text-sm font-semibold text-ink">{proker.tempat}</p>
        </div>
        <div className="bg-cream-50 rounded-lg px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Dana</p>
          <p className="text-sm font-semibold text-ink">{proker.dana}</p>
        </div>
        <div className="bg-cream-50 rounded-lg px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Peserta</p>
          <p className="text-sm font-semibold text-ink">{proker.jenisPeserta}</p>
        </div>
      </section>
    </div>
  );
}
