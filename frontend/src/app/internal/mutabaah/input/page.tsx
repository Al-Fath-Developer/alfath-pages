'use client';

import { ArrowLeft, HandHeart, Calendar } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

import MutabaahForm from '@/components/internal/mutabaah/MutabaahForm';
import { useApi, useMutate } from '@/lib/use-api';
import {
  getItemIdByTemplateId,
  mutabaahItemDefs,
  type MutabaahItemId,
  type MutabaahValues,
} from '@/data/internal/mock-mutabaah';
import { Loader2 } from 'lucide-react';

function MutabaahInputContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const weekParam = searchParams.get('week') || undefined;

  const { data, isLoading } = useApi<any>(
    `/api/mutabaah/week${weekParam ? `?date=${weekParam}` : ''}`,
  );

  const { mutate, isLoading: saving } = useMutate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  const entry = data?.entry ?? null;
  const weekStartDate = data?.weekStartDate ?? '';
  const weekRange = data?.weekRange ?? '';
  const isEditingPast = entry && entry.weekStartDate !== weekStartDate;

  async function handleSave(
    values: MutabaahValues,
    isHaid: boolean,
    refleksi: any,
  ) {
    setSubmitError(null);

    const items = mutabaahItemDefs
      .filter((def) => values[def.id] !== null && values[def.id] !== undefined)
      .map((def) => ({
        templateId: def.templateId,
        score: values[def.id] as number,
      }));

    try {
      await mutate('/api/mutabaah/week', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weekStartDate, isHaid, refleksi, items }),
      });
      router.push('/internal/mutabaah');
    } catch {
      setSubmitError('Gagal menyimpan. Coba lagi.');
    }
  }

  // Convert API entry items back to form values
  const initialValues = entry?.items
    ? (() => {
        const vals: Partial<MutabaahValues> = {};
        for (const item of entry.items) {
          const itemId = getItemIdByTemplateId(item.templateId);
          if (itemId) vals[itemId] = item.score;
        }
        return vals as MutabaahValues;
      })()
    : undefined;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <Link
        href="/internal/mutabaah"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors mb-4"
      >
        <ArrowLeft size={14} />
        Kembali ke Dashboard
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight mb-2 flex items-center gap-2">
          <HandHeart className="text-primary" size={28} />
          {isEditingPast && entry ? 'Edit Mutabaah' : 'Input Mutabaah'}
        </h1>
        <div className="flex items-center gap-2 text-sm text-neutral-500 flex-wrap">
          <Calendar size={14} />
          <span>Pekan {weekRange}</span>
          {isEditingPast && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
              Edit Pekan Lalu
            </span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <MutabaahForm
          weekData={{ weekStartDate, weekRange, isHaid: entry?.isHaid ?? false, refleksi: entry?.refleksi ?? null, initialValues }}
          onSave={handleSave}
          isSaving={saving}
          submitError={submitError}
        />
      </div>
    </div>
  );
}

export default function MutabaahInputPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-neutral-500">Memuat...</div>}>
      <MutabaahInputContent />
    </Suspense>
  );
}
