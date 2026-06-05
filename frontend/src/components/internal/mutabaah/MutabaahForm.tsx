'use client';

import { useMemo, useState } from 'react';
import ErrorAlert from '@/components/shared/ErrorAlert';

import {
  calcWeekScore,
  emptyRefleksi,
  emptyValues,
  getScoreCategory,
  mutabaahItemDefs,
  type MutabaahItemDef,
  type MutabaahItemId,
  type MutabaahValues,
  type RefleksiData,
} from '@/data/internal/mock-mutabaah';

import AmalanCard from './AmalanCard';
import HaidToggle from './HaidToggle';
import ProgressFooter from './ProgressFooter';
import RefleksiForm from './RefleksiForm';
import {
  ChoiceGrid,
  NumberGrid,
  RadioGroup,
  SliderInput,
  StepperInput,
  ToggleButton,
} from './InputPrimitives';

interface WeekData {
  weekStartDate: string;
  weekRange: string;
  isHaid: boolean;
  refleksi: RefleksiData | null;
  initialValues?: MutabaahValues;
}

interface Props {
  weekData: WeekData;
  onSave: (values: MutabaahValues, isHaid: boolean, refleksi: RefleksiData) => Promise<void>;
  isSaving?: boolean;
  submitError?: string | null;
}

function ItemInput({
  def,
  value,
  onChange,
  disabled,
}: {
  def: MutabaahItemDef;
  value: number | null;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  switch (def.inputType) {
    case 'choice_grid':
      return <ChoiceGrid options={def.options ?? []} value={value} onChange={onChange} disabled={disabled} />;
    case 'radio':
      return <RadioGroup options={def.options ?? []} value={value} onChange={onChange} disabled={disabled} />;
    case 'slider':
      return <SliderInput min={def.min ?? 0} max={def.max ?? 7} value={value} onChange={onChange} disabled={disabled} />;
    case 'number_grid':
      return <NumberGrid min={def.min ?? 0} max={def.max ?? 7} value={value} onChange={onChange} disabled={disabled} />;
    case 'stepper':
      return <StepperInput min={def.min ?? 0} max={def.max ?? 7} value={value ?? 0} onChange={onChange} disabled={disabled} />;
    case 'toggle':
      return <ToggleButton options={def.options ?? []} value={value} onChange={onChange} disabled={disabled} />;
  }
}

export default function MutabaahForm({ weekData, onSave, isSaving = false, submitError }: Props) {
  const [isHaid, setIsHaid] = useState(weekData.isHaid);
  const [values, setValues] = useState<MutabaahValues>(
    weekData.initialValues ?? emptyValues(),
  );
  const [refleksi, setRefleksi] = useState<RefleksiData>(
    weekData.refleksi ?? emptyRefleksi(),
  );
  const [isSaved, setIsSaved] = useState(!!weekData.initialValues);

  const score = useMemo(() => calcWeekScore(values, isHaid), [values, isHaid]);

  const { filled, total } = useMemo(() => {
    let f = 0;
    let t = 0;
    mutabaahItemDefs.forEach((def) => {
      if (isHaid && def.skipOnHaid) return;
      t += 1;
      if (values[def.id] !== null && values[def.id] !== undefined) f += 1;
    });
    return { filled: f, total: t };
  }, [values, isHaid]);

  function updateItem(id: MutabaahItemId, v: number) {
    setValues((prev) => ({ ...prev, [id]: v }));
    setIsSaved(false);
  }

  async function handleSave() {
    await onSave(values, isHaid, refleksi);
    setIsSaved(true);
  }

  return (
    <div className="space-y-4 pb-32">
      {isSaved && filled === total && (
        <div className="bg-white rounded-xl shadow-sm border border-cream-100 p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">Skor Pekan Ini</p>
          <p className="text-5xl font-bold text-ink mb-1">{score}</p>
          <p className="text-sm text-primary font-semibold">
            ●             {getScoreCategory(score).label}
          </p>
        </div>
      )}

      {submitError && <ErrorAlert message={submitError} />}

      <HaidToggle value={isHaid} onChange={setIsHaid} />

      {mutabaahItemDefs.map((def) => {
        const isSkipped = isHaid && def.skipOnHaid;
        const value = values[def.id];
        const isFilled = !isSkipped && value !== null && value !== undefined;
        return (
          <AmalanCard key={def.id} icon={def.icon} name={def.name} question={def.question} hint={def.hint} isFilled={isFilled} isSkipped={isSkipped}>
            <ItemInput def={def} value={value ?? null} onChange={(v) => updateItem(def.id, v)} disabled={isSkipped} />
          </AmalanCard>
        );
      })}

      <RefleksiForm value={refleksi} onChange={setRefleksi} />

      <ProgressFooter
        filled={filled}
        total={total}
        weekRange={weekData.weekRange}
        onSave={handleSave}
        isSaving={isSaving}
        isSaved={isSaved}
      />
    </div>
  );
}
