'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

import type { Mood } from '@/data/login-moods';

interface MoodButtonProps {
  mood: Mood;
  isSelected: boolean;
  onClick: () => void;
}

export default function MoodButton({ mood, isSelected, onClick }: MoodButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="relative">
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-10 pointer-events-none"
            role="tooltip"
          >
            <div className="bg-ink text-white text-xs rounded-lg shadow-lg px-3 py-2 w-44 text-center">
              <p className="font-bold mb-0.5">{mood.label}</p>
              <p className="text-white/70 leading-snug">{mood.tooltip}</p>
              {/* Arrow */}
              <span
                aria-hidden="true"
                className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-ink"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        aria-label={`Pilih mood: ${mood.label}`}
        aria-pressed={isSelected}
        className={`relative flex items-center justify-center w-12 h-12 rounded-lg text-2xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
          isSelected
            ? 'bg-primary-soft border-2 border-primary scale-110'
            : 'bg-white border-2 border-cream-200 opacity-70 hover:opacity-100 hover:scale-110 hover:border-cream-300'
        }`}
      >
        <span aria-hidden="true">{mood.emoji}</span>
      </button>
    </div>
  );
}
