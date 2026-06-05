'use client';

interface ProgressFooterProps {
  filled: number;
  total: number;
  weekRange: string;
  onSave: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export default function ProgressFooter({
  filled,
  total,
  weekRange,
  onSave,
  isSaving,
  isSaved,
}: ProgressFooterProps) {
  const pct = total > 0 ? Math.round((filled / total) * 100) : 0;
  return (
    <div className="sticky bottom-0 z-20 bg-white border-t border-cream-200 shadow-[0_-2px_12px_rgba(26,0,5,0.06)] px-4 py-3">
      <div className="max-w-3xl mx-auto flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <p className="text-xs font-semibold text-ink mb-1">
            <span className="text-primary">{filled}</span> / {total} item · {pct}%
          </p>
          <div className="h-2 bg-cream-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving || filled === 0}
          className={`bg-primary text-white font-bold text-sm px-6 py-3 rounded-lg transition-colors ${
            isSaving || filled === 0
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-primary-dark'
          }`}
        >
          {isSaving ? 'Menyimpan...' : isSaved ? 'Tersimpan ✓' : `Simpan Mutabaah ${weekRange.split(' ')[0]}–${weekRange.split(' ')[2]}`}
        </button>
      </div>
    </div>
  );
}
