'use client';

import type { RefleksiData } from '@/data/internal/mock-mutabaah';

interface RefleksiFormProps {
  value: RefleksiData;
  onChange: (next: RefleksiData) => void;
  disabled?: boolean;
}

const fields: Array<{ key: keyof Omit<RefleksiData, 'lebihBaik'>; label: string; placeholder: string }> = [
  {
    key: 'beban',
    label: 'Ada yang jadi beban pikiran?',
    placeholder: 'Tulis di sini...',
  },
  {
    key: 'halBaik',
    label: 'Hal baik yang sudah kamu lakukan?',
    placeholder: 'Tulis di sini...',
  },
  {
    key: 'halBuruk',
    label: 'Hal buruk yang tidak sengaja dilakukan?',
    placeholder: 'Tulis di sini...',
  },
  {
    key: 'inginDiperbaiki',
    label: 'Hal yang ingin diperbaiki?',
    placeholder: 'Tulis di sini...',
  },
];

export default function RefleksiForm({ value, onChange, disabled }: RefleksiFormProps) {
  function update<K extends keyof RefleksiData>(key: K, val: RefleksiData[K]) {
    onChange({ ...value, [key]: val });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-cream-100 flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">💭</span>
        <div>
          <h3 className="font-bold text-ink">Refleksi Pekan Ini</h3>
          <p className="text-xs text-neutral-500 mt-0.5">Opsional — hanya untuk dirimu</p>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="block text-sm font-semibold text-ink mb-1.5">
              {f.label}
            </label>
            <textarea
              id={f.key}
              value={value[f.key]}
              onChange={(e) => update(f.key, e.target.value)}
              placeholder={f.placeholder}
              disabled={disabled}
              rows={2}
              className="w-full bg-cream-50 border border-cream-200 rounded-lg px-3 py-2 text-sm text-ink placeholder:text-neutral-400 focus:outline-none focus:border-primary resize-none disabled:opacity-50"
            />
          </div>
        ))}

        {/* Lebih baik dari pekan lalu? */}
        <div>
          <p className="block text-sm font-semibold text-ink mb-2">
            Sudah lebih baik dari pekan lalu?
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => update('lebihBaik', 'yes')}
              disabled={disabled}
              className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 transition-colors text-left text-sm ${
                value.lebihBaik === 'yes'
                  ? 'border-primary bg-primary-soft'
                  : 'border-cream-200 hover:border-primary/40 bg-white'
              } disabled:opacity-50`}
            >
              <span
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  value.lebihBaik === 'yes' ? 'border-primary' : 'border-neutral-300'
                }`}
              >
                {value.lebihBaik === 'yes' && (
                  <span className="w-2 h-2 rounded-full bg-primary" />
                )}
              </span>
              <span className="text-ink flex-1">Insyaallah sudah</span>
              <span>🔥</span>
            </button>
            <button
              type="button"
              onClick={() => update('lebihBaik', 'still')}
              disabled={disabled}
              className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 transition-colors text-left text-sm ${
                value.lebihBaik === 'still'
                  ? 'border-primary bg-primary-soft'
                  : 'border-cream-200 hover:border-primary/40 bg-white'
              } disabled:opacity-50`}
            >
              <span
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                  value.lebihBaik === 'still' ? 'border-primary' : 'border-neutral-300'
                }`}
              >
                {value.lebihBaik === 'still' && (
                  <span className="w-2 h-2 rounded-full bg-primary" />
                )}
              </span>
              <span className="text-ink flex-1">Masih berusaha</span>
              <span>💪</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
