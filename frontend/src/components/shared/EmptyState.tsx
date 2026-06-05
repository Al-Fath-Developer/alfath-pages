export default function EmptyState({ message = 'Belum ada data.' }: { message?: string }) {
  return (
    <div className="bg-white rounded-xl p-8 text-center border border-cream-100">
      <p className="text-neutral-500">{message}</p>
    </div>
  );
}
