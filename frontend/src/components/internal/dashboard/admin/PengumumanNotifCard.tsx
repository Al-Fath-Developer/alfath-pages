'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, AlertCircle, ChevronDown } from 'lucide-react';
import Link from 'next/link';

import { useApi } from '@/lib/use-api';

interface PengumumanNotifCardProps {
  isInti?: boolean;
  stats?: { pendingVerif?: { count: number } } | null;
}

export default function PengumumanNotifCard({ isInti, stats }: PengumumanNotifCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { data: keuData } = useApi<any>('/api/keuangan?status=PENDING&limit=1');

  const pendingCount = stats?.pendingVerif?.count ?? 0;
  const keuMeta = ((keuData as any)?.meta) ?? {};
  const pendingKeu = (keuMeta?.total) ?? 0;

  const groups = [
    ...(pendingKeu > 0 ? [{ categ: 'Keuangan', items: [{ text: `${pendingKeu} transaksi pending approval`, href: '/internal/keuangan' }] }] : []),
    ...(isInti && pendingCount > 0 ? [{ categ: 'Verifikasi Kader', items: [{ text: `${pendingCount} kader pending verifikasi`, href: '/internal/kader?status=PENDING' }] }] : []),
  ];

  const totalItems = groups.reduce((s, g) => s + g.items.length, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <button type="button" onClick={() => setExpanded(!expanded)} className="w-full px-5 py-4 border-b border-cream-100 flex items-center justify-between text-left hover:bg-cream-50 transition-colors">
        <h2 className="font-bold text-ink flex items-center gap-2"><Bell size={16} className="text-primary" />Perlu Tindakan<span className="text-[10px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">{totalItems}</span></h2>
        <ChevronDown size={14} className={`text-neutral-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            {totalItems === 0 ? (
              <div className="px-5 py-5 text-center">
                <p className="text-sm font-bold text-ink mb-0.5">Semua Beres</p>
                <p className="text-xs text-neutral-500">Tidak ada yang perlu ditindaklanjuti.</p>
              </div>
            ) : (
              <div className="px-5 py-4 space-y-4">
                {groups.map((g) => (
                  <div key={g.categ}>
                    <div className="flex items-center gap-1.5 mb-1.5"><AlertCircle size={12} className="text-neutral-500" /><p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">{g.categ}</p><span className="text-[9px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">{g.items.length}</span></div>
                    {g.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-2 ml-4 mb-1"><span className="w-1 h-1 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" /><div className="flex-1 min-w-0"><p className="text-xs text-ink leading-snug">{item.text}</p><Link href={item.href} className="text-[10px] font-semibold text-primary hover:text-primary-dark transition-colors">Lihat</Link></div></div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="px-5 py-3 border-t border-cream-100 text-right">
        <Link href="/internal/pengumuman" className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Lihat Semua Tindakan</Link>
      </div>
    </div>
  );
}
