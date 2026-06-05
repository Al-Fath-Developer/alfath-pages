'use client';

import { PERIOD_OPTIONS, type Period } from '@/data/internal/mock-mutabaah';

interface PeriodSelectorProps {
  value: Period;
  onChange: (period: Period) => void;
}

export default function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  return (
    <div
      role="tablist"
      aria-label="Periode perbandingan"
      className="inline-flex bg-cream-100 rounded-lg p-0.5"
    >
      {PERIOD_OPTIONS.map((opt) => {
        const selected = value === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.key)}
            className={`text-xs font-semibold px-3 py-1.5 rounded transition-colors ${
              selected ? 'bg-white shadow-sm text-primary' : 'text-neutral-600 hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
