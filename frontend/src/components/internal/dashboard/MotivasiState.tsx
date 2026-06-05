import { dashboardStats, getMotivasi, type KeaktifanCategory } from '@/data/internal/stats';
import { useAuth } from '@/lib/auth-context';

interface Props {
  category?: KeaktifanCategory;
}

export default function MotivasiState({ category }: Props) {
  const { keaktifan } = dashboardStats;
  const { user } = useAuth();
  const cat = category ?? keaktifan.category;
  const motivasi = getMotivasi(cat, user.name);

  return (
    <div className={`rounded-xl p-5 flex items-start gap-4 ${
      cat === 'SANGAT_AKTIF'
        ? 'bg-green-50 border border-green-200'
        : cat === 'KURANG_AKTIF'
          ? 'bg-primary-soft border border-primary/20'
          : 'bg-primary-soft border border-primary/15'
    }`}>
      <div className="flex-shrink-0 text-2xl">{motivasi.emoji}</div>
      <div className="flex-1">
        <h3 className="font-bold text-ink mb-0.5">{motivasi.headline}</h3>
        <p className="text-sm text-neutral-600">{motivasi.body}</p>
      </div>
    </div>
  );
}
