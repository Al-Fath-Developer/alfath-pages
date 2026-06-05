'use client';

import { Pencil, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import {
  getScoreCategory,
  getItemIdByTemplateId,
  getWeeksByPeriod,
  mutabaahItemDefs,
  type Period,
} from '@/data/internal/mock-mutabaah';

interface RiwayatTableProps {
  period: Period;
  history?: Array<{
    id: string;
    weekStartDate: string;
    weekRange: string;
    isFilled: boolean;
    isHaid: boolean;
    totalScore: number;
    refleksi: any;
    items: Array<{ templateId: string; templateName: string; score: number; maxScore: number }>;
  }> | null;
}

interface DetailWeek {
  id: string;
  weekStartDate: string;
  weekRange: string;
  isFilled: boolean;
  isHaid: boolean;
  totalScore: number;
  refleksi: any;
  items: Array<{ templateId: string; templateName: string; score: number; maxScore: number }>;
}

function DetailModal({
  week,
  onClose,
}: {
  week: DetailWeek;
  onClose: () => void;
}) {
  const cat = getScoreCategory(week.totalScore);

  const itemScores = mutabaahItemDefs.map((def) => {
    const apiItem = week.items?.find((item) => getItemIdByTemplateId(item.templateId) === def.id);
    const skipped = week.isHaid && def.skipOnHaid;
    return {
      def,
      score: apiItem?.score ?? null,
      maxScore: apiItem?.maxScore ?? def.max ?? 7,
      skipped,
      scored: apiItem ? def.toScore(apiItem.score) : null,
    };
  });

  const refleksi = week.refleksi;

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="font-bold text-ink">Pekan {week.weekRange}</h3>
            <p className="text-xs mt-0.5">
              <span className="font-bold text-ink">Skor: {week.totalScore}</span>
              <span className={`ml-2 ${cat.color}`}>- {cat.label}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-100">
                <th className="text-left text-xs font-bold uppercase tracking-wider text-neutral-500 py-2">Item</th>
                <th className="text-left text-xs font-bold uppercase tracking-wider text-neutral-500 py-2">Input</th>
                <th className="text-right text-xs font-bold uppercase tracking-wider text-neutral-500 py-2">Skor</th>
              </tr>
            </thead>
            <tbody>
              {itemScores.map((item) => (
                <tr key={item.def.id} className="border-b border-cream-100 last:border-b-0">
                  <td className="py-2 text-ink flex items-center gap-1.5">
                    <span>{item.def.icon}</span>
                    {item.def.name}
                  </td>
                  <td className="py-2 text-neutral-600">
                    {item.skipped ? (
                      <span className="italic">-- skip (haid)</span>
                    ) : item.score !== null ? (
                      <span>{item.score} / {item.maxScore}</span>
                    ) : (
                      <span>--</span>
                    )}
                  </td>
                  <td className="py-2 text-right font-bold text-ink">
                    {item.skipped ? '--' : item.scored !== null ? item.scored : '--'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {refleksi && (refleksi.beban || refleksi.halBaik || refleksi.halBuruk || refleksi.inginDiperbaiki) && (
          <div className="px-5 py-4 border-t border-cream-100 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Refleksi</h4>
            {refleksi.beban && (
              <p className="text-sm text-ink"><span className="font-semibold">Beban:</span> <span className="text-neutral-600 italic">"{refleksi.beban}"</span></p>
            )}
            {refleksi.halBaik && (
              <p className="text-sm text-ink"><span className="font-semibold">Hal baik:</span> <span className="text-neutral-600 italic">"{refleksi.halBaik}"</span></p>
            )}
            {refleksi.halBuruk && (
              <p className="text-sm text-ink"><span className="font-semibold">Hal buruk:</span> <span className="text-neutral-600 italic">"{refleksi.halBuruk}"</span></p>
            )}
            {refleksi.inginDiperbaiki && (
              <p className="text-sm text-ink"><span className="font-semibold">Ingin diperbaiki:</span> <span className="text-neutral-600 italic">"{refleksi.inginDiperbaiki}"</span></p>
            )}
          </div>
        )}

        <div className="px-5 py-4 border-t border-cream-100 sticky bottom-0 bg-white">
          <Link
            href={`/internal/mutabaah/input?week=${week.weekStartDate || week.id}`}
            className="inline-flex items-center gap-2 bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors"
          >
            <Pencil size={14} /> Edit Jawaban
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RiwayatTable({ period, history }: RiwayatTableProps) {
  const weeks = history ?? getWeeksByPeriod(period);
  const [selected, setSelected] = useState<DetailWeek | null>(null);

  const isApiData = Array.isArray(history) && history.length > 0 && 'items' in (history[0] || {});

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-cream-100">
          <h3 className="font-bold text-ink">Riwayat Mingguan</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-100 bg-cream-50">
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Pekan</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Skor</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Kategori</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-neutral-500">Haid</th>
                <th className="px-5 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {(Array.isArray(weeks) ? weeks : []).length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-neutral-500">Belum ada data.</td></tr>
              ) : (Array.isArray(weeks) ? weeks : []).map((w: any) => {
                const cat = getScoreCategory(w.totalScore ?? 0);
                const isFilled = isApiData ? (w.items?.length > 0) : w.isFilled;
                return (
                  <tr key={w.id ?? w.weekStartDate}
                    onClick={() => setSelected(w as DetailWeek)}
                    className="border-b border-cream-100 hover:bg-cream-50 transition-colors cursor-pointer">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        {isFilled ? <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" /> : <span className="w-2 h-2 rounded-full bg-neutral-300 flex-shrink-0" />}
                        <span className="font-semibold text-ink">{w.weekRange}</span>
                      </div>
                    </td>
                    <td className="py-3"><span className="font-bold text-ink">{w.totalScore}</span></td>
                    <td className="py-3"><span className={`text-xs font-semibold ${cat.color}`}>- {cat.label}</span></td>
                    <td className="py-3">{w.isHaid ? <span className="text-[10px] text-neutral-500">Ya</span> : <span className="text-[10px] text-neutral-400">--</span>}</td>
                    <td className="py-3"><Pencil size={13} className="text-neutral-400" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <DetailModal week={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
