import type { ReactNode } from 'react';

interface AmalanCardProps {
  icon: string;
  name: string;
  question?: string;
  hint?: string;
  isFilled?: boolean;
  isSkipped?: boolean;
  children: ReactNode;
}

export default function AmalanCard({
  icon,
  name,
  question,
  hint,
  isFilled = false,
  isSkipped = false,
  children,
}: AmalanCardProps) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-colors ${
        isSkipped
          ? 'border-cream-200 opacity-50'
          : isFilled
            ? 'border-green-200'
            : 'border-cream-100'
      }`}
    >
      <div className="px-5 py-4 border-b border-cream-100 flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-ink">{name}</h3>
            {isFilled && !isSkipped && (
              <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full uppercase">
                Terisi ✓
              </span>
            )}
            {!isFilled && !isSkipped && (
              <span
                aria-label="Belum diisi"
                className="w-2 h-2 rounded-full bg-primary"
              />
            )}
            {isSkipped && (
              <span className="text-[10px] font-bold text-neutral-500 bg-cream-100 px-2 py-0.5 rounded-full uppercase">
                Tidak dihitung
              </span>
            )}
          </div>
          {question && <p className="text-xs text-neutral-500 mt-0.5">{question}</p>}
        </div>
      </div>

      {isSkipped ? (
        <div className="px-5 py-4 bg-cream-50">
          <p className="text-sm text-neutral-500 text-center">
            Sedang haid pekan ini — item ini tidak dihitung.
          </p>
        </div>
      ) : (
        <div className="px-5 py-4">
          {children}
          {hint && <p className="text-xs text-neutral-500 mt-3">{hint}</p>}
        </div>
      )}
    </div>
  );
}
