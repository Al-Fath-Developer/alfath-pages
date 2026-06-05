'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

import { getRandomQuote, type LoginQuote } from '@/data/login-quotes';

export default function QuoteCard() {
  const [quote, setQuote] = useState<LoginQuote | null>(null);

  // Pick random quote di client untuk avoid hydration mismatch
  useEffect(() => {
    setQuote(getRandomQuote());
  }, []);

  if (!quote) {
    // Skeleton dengan tinggi mirip — supaya tidak ada layout shift
    return (
      <div className="border-l-2 border-primary/40 pl-5 min-h-[120px]" aria-hidden="true">
        <span className="text-3xl text-primary/30 leading-none block mb-2">❝</span>
        <div className="h-3 bg-white/[0.03] rounded mb-2 w-full" />
        <div className="h-3 bg-white/[0.03] rounded mb-4 w-3/4" />
        <div className="h-2 bg-white/[0.03] rounded w-1/3" />
      </div>
    );
  }

  return (
    <motion.div
      key={quote.source}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="border-l-2 border-primary/60 pl-5"
    >
      <span
        aria-hidden="true"
        className="text-4xl text-primary/70 leading-none block mb-2 font-bold"
      >
        ❝
      </span>
      <p className="text-base text-white/80 italic leading-relaxed mb-4">
        {quote.text}
      </p>
      <p className="text-xs uppercase tracking-[0.15em] text-white/40 font-semibold">
        — {quote.source}
      </p>
    </motion.div>
  );
}
