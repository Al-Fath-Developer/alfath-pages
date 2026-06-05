const statusBadge: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Active', cls: 'bg-green-100 text-green-700' },
  PENDING: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700' },
  INACTIVE: { label: 'Inactive', cls: 'bg-neutral-100 text-neutral-700' },
  ALUMNI: { label: 'Alumni', cls: 'bg-blue-100 text-blue-700' },
  RESIGNED: { label: 'Resigned', cls: 'bg-primary-soft text-primary' },
};

export default function StatusBadge({ status }: { status: string }) {
  const s = statusBadge[status] || { label: status, cls: 'bg-neutral-100 text-neutral-700' };
  return (
    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full whitespace-nowrap ${s.cls}`}>
      {s.label}
    </span>
  );
}
