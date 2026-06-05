'use client';

interface HaidToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

export default function HaidToggle({ value, onChange }: HaidToggleProps) {
  return (
    <label className="bg-white rounded-xl shadow-sm border border-cream-100 px-5 py-4 flex items-center gap-3 cursor-pointer hover:border-primary/30 transition-colors">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-primary cursor-pointer"
      />
      <div className="flex-1">
        <span className="font-semibold text-sm text-ink">Sedang haid pekan ini</span>
        <p className="text-xs text-neutral-500 mt-0.5">
          Item shalat (fardhu, berjamaah, tahajud, dhuha, shaum) tidak akan dihitung.
        </p>
      </div>
    </label>
  );
}
