'use client';

import { moods, getMoodById, type MoodId } from '@/data/login-moods';
import MoodButton from './MoodButton';

interface MoodSelectorProps {
  value: MoodId | null;
  onChange: (moodId: MoodId) => void;
  error?: string;
}

export default function MoodSelector({ value, onChange, error }: MoodSelectorProps) {
  const selectedMood = getMoodById(value);

  return (
    <div>
      <label
        htmlFor="mood-selector"
        className="block text-sm font-bold text-ink mb-3"
      >
        Lagi gimana hari ini?
      </label>

      <div
        id="mood-selector"
        role="radiogroup"
        aria-label="Pilihan mood hari ini"
        className="flex flex-wrap gap-2 mb-2"
      >
        {moods.map((mood) => (
          <MoodButton
            key={mood.id}
            mood={mood}
            isSelected={value === mood.id}
            onClick={() => onChange(mood.id)}
          />
        ))}
      </div>

      {/* Helper text + aria-live announcement */}
      <p
        className={`text-xs ${error ? 'text-primary' : 'text-neutral-500'}`}
        aria-live="polite"
      >
        {error
          ? error
          : selectedMood
            ? `${selectedMood.emoji} ${selectedMood.label} terpilih.`
            : 'Pilih satu emoji untuk lanjut.'}
      </p>
    </div>
  );
}
