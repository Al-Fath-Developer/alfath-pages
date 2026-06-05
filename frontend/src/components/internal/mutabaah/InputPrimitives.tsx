'use client';

import { Minus, Plus } from 'lucide-react';

import type { ChoiceOption } from '@/data/internal/mock-mutabaah';

// ─── ChoiceGrid: pilihan dengan emoji + sublabel (untuk Shalat Fardhu) ───

interface ChoiceGridProps {
  options: ChoiceOption[];
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function ChoiceGrid({ options, value, onChange, disabled }: ChoiceGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            disabled={disabled}
            className={`flex flex-col items-center justify-center gap-0.5 py-3 px-2 rounded-lg border-2 transition-colors ${
              selected
                ? 'border-primary bg-primary-soft'
                : 'border-cream-200 hover:border-primary/40 bg-white'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <span className="text-2xl font-bold text-ink">{opt.label}</span>
            {opt.sublabel && <span className="text-[11px] text-neutral-500">{opt.sublabel}</span>}
            {opt.emoji && <span className="text-base">{opt.emoji}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── RadioGroup: vertikal list radio dengan label + emoji ──────────────

interface RadioGroupProps {
  options: ChoiceOption[];
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function RadioGroup({ options, value, onChange, disabled }: RadioGroupProps) {
  return (
    <div className="space-y-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            disabled={disabled}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-colors text-left ${
              selected
                ? 'border-primary bg-primary-soft'
                : 'border-cream-200 hover:border-primary/40 bg-white'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <span
              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                selected ? 'border-primary' : 'border-neutral-300'
              }`}
            >
              {selected && <span className="w-2 h-2 rounded-full bg-primary" />}
            </span>
            <span className="text-sm text-ink flex-1">{opt.label}</span>
            {opt.emoji && <span className="text-base">{opt.emoji}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── SliderInput: slider 0-N dengan angka besar di tengah ──────────────

interface SliderInputProps {
  min: number;
  max: number;
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  unit?: string;
}

export function SliderInput({ min, max, value, onChange, disabled, unit = 'hari' }: SliderInputProps) {
  const v = value ?? min;
  return (
    <div>
      <p className="text-center text-5xl font-bold text-ink mb-3">{v}</p>
      <input
        type="range"
        min={min}
        max={max}
        value={v}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full accent-primary cursor-pointer disabled:opacity-50"
      />
      <div className="flex justify-between text-[10px] text-neutral-500 mt-1 px-0.5">
        {Array.from({ length: max - min + 1 }, (_, i) => (
          <span key={i}>{min + i}</span>
        ))}
      </div>
      <p className="text-center text-xs text-neutral-500 mt-2">
        {v} {unit} pekan ini
      </p>
    </div>
  );
}

// ─── NumberGrid: grid angka 0-N (untuk Dhuha) ─────────────────────────

interface NumberGridProps {
  min: number;
  max: number;
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function NumberGrid({ min, max, value, onChange, disabled }: NumberGridProps) {
  const numbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div className="grid grid-cols-4 gap-2">
      {numbers.map((n) => {
        const selected = value === n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            disabled={disabled}
            className={`aspect-square flex items-center justify-center text-lg font-bold rounded-lg border-2 transition-colors ${
              selected
                ? 'border-primary bg-primary-soft text-primary'
                : 'border-cream-200 hover:border-primary/40 bg-white text-ink'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

// ─── StepperInput: -/+ dengan angka di tengah ─────────────────────────

interface StepperInputProps {
  min: number;
  max: number;
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function StepperInput({ min, max, value, onChange, disabled }: StepperInputProps) {
  const v = value ?? min;
  const pct = max > min ? ((v - min) / (max - min)) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-center gap-4 mb-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, v - 1))}
          disabled={disabled || v <= min}
          aria-label="Kurangi"
          className="w-10 h-10 rounded-full bg-cream-100 hover:bg-cream-200 text-ink flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <Minus size={18} />
        </button>
        <span className="text-5xl font-bold text-ink min-w-[60px] text-center">{v}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, v + 1))}
          disabled={disabled || v >= max}
          aria-label="Tambah"
          className="w-10 h-10 rounded-full bg-primary hover:bg-primary-dark text-white flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>
      <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-center text-xs text-neutral-500 mt-1">
        {v} / {max}
      </p>
    </div>
  );
}

// ─── ToggleButton: dua pilihan besar (Sedekah) ─────────────────────────

interface ToggleButtonProps {
  options: ChoiceOption[];
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function ToggleButton({ options, value, onChange, disabled }: ToggleButtonProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((opt) => {
        const selected = value === opt.value;
        const isPositive = opt.value === 1;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            disabled={disabled}
            className={`flex flex-col items-center justify-center gap-1 py-5 rounded-lg border-2 transition-colors ${
              selected
                ? isPositive
                  ? 'border-green-500 bg-green-50'
                  : 'border-primary bg-primary-soft'
                : 'border-cream-200 hover:border-primary/40 bg-white'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {opt.emoji && <span className="text-3xl">{opt.emoji}</span>}
            <span className="text-base font-bold text-ink">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
