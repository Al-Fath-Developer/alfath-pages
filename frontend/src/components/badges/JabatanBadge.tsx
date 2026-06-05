const jabatanBadge: Record<string, string> = {
  KETUA: 'bg-primary-soft text-primary',
  WAKIL_KETUA: 'bg-primary-soft text-primary',
  SEKBEND: 'bg-primary-soft text-primary',
  KEPALA_BIDANG: 'bg-blue-100 text-blue-700',
  WAKIL_KEPALA_BIDANG: 'bg-blue-100 text-blue-700',
  SEKBEND_BIDANG: 'bg-blue-100 text-blue-700',
  ANGGOTA: 'bg-neutral-100 text-neutral-700',
};

function getJabatanShort(j: string): string {
  const map: Record<string, string> = {
    KETUA: 'Ketua', WAKIL_KETUA: 'Wakil', SEKBEND: 'SekBend',
    KEPALA_BIDANG: 'Ka. Bid', WAKIL_KEPALA_BIDANG: 'Waka. Bid',
    SEKBEND_BIDANG: 'SekBend Bid', ANGGOTA: 'Anggota',
  };
  return map[j] || j;
}

export default function JabatanBadge({ jabatan }: { jabatan: string }) {
  return (
    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full whitespace-nowrap ${jabatanBadge[jabatan] || ''}`}>
      {getJabatanShort(jabatan)}
    </span>
  );
}
