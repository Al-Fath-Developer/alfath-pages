'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface CollapsibleWidgetProps {
  title: string;
  defaultExpanded?: boolean;
  children: React.ReactNode;
  badge?: number | string;
}

export default function CollapsibleWidget({ title, defaultExpanded = true, children, badge }: CollapsibleWidgetProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 border-b border-cream-100 flex items-center justify-between text-left hover:bg-cream-50 transition-colors"
      >
        <span className="font-bold text-ink">{title}{badge !== undefined && <span className="ml-2 text-[10px] font-bold bg-primary text-white px-1.5 py-0.5 rounded-full">{badge}</span>}</span>
        <ChevronDown size={14} className={`text-neutral-400 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
