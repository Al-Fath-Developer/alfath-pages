'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { getMoodById, type MoodId } from '@/data/login-moods';

type AvatarSize = 'sm' | 'md' | 'lg';

interface AvatarWithMoodProps {
  name: string;
  moodId?: MoodId | null;
  size?: AvatarSize;
  showTooltip?: boolean;
  className?: string;
}

const sizeClasses: Record<AvatarSize, { container: string; text: string; emoji: string }> = {
  sm: { container: 'w-8 h-8', text: 'text-xs', emoji: 'text-xs -top-1 -right-1' },
  md: { container: 'w-10 h-10', text: 'text-sm', emoji: 'text-sm -top-1 -right-1' },
  lg: { container: 'w-16 h-16', text: 'text-xl', emoji: 'text-lg -top-1 -right-1' },
};

/**
 * Hash-based color picker — supaya warna avatar konsisten per nama.
 */
function getInitialColor(name: string): string {
  const colors = [
    'bg-red-100 text-red-700',
    'bg-blue-100 text-blue-700',
    'bg-green-100 text-green-700',
    'bg-yellow-100 text-yellow-700',
    'bg-purple-100 text-purple-700',
    'bg-pink-100 text-pink-700',
    'bg-indigo-100 text-indigo-700',
    'bg-teal-100 text-teal-700',
    'bg-orange-100 text-orange-700',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function AvatarWithMood({
  name,
  moodId,
  size = 'md',
  showTooltip = false,
  className = '',
}: AvatarWithMoodProps) {
  const [isHovered, setIsHovered] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);
  const mood = getMoodById(moodId ?? null);
  const sizeClass = sizeClasses[size];
  const colorClass = getInitialColor(name);
  const initials = getInitials(name);

  // Calculate tooltip position relative to viewport
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const rafRef = useRef<number>(0);

  const updateTooltipPos = useCallback(() => {
    if (avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect();
      setTooltipPos({ top: rect.top - 8, left: rect.left + rect.width / 2 });
    }
  }, []);

  // Continuously track position while hovered (marquee animation moves avatar)
  useEffect(() => {
    if (!isHovered || !showTooltip) return;
    function tick() {
      updateTooltipPos();
      rafRef.current = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(rafRef.current);
  }, [isHovered, showTooltip, updateTooltipPos]);

  function handleMouseEnter() {
    updateTooltipPos();
    setIsHovered(true);
  }

  return (
    <div
      ref={avatarRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={() => showTooltip && handleMouseEnter()}
      onMouseLeave={() => showTooltip && setIsHovered(false)}
      onFocus={() => showTooltip && setIsHovered(true)}
      onBlur={() => showTooltip && setIsHovered(false)}
    >
      <div
        className={`${sizeClass.container} rounded-full flex items-center justify-center font-bold ${sizeClass.text} ${colorClass} select-none`}
        aria-label={`Avatar ${name}`}
      >
        {initials}
      </div>

      {/* Mood emoji corner badge */}
      {mood && (
        <span
          aria-hidden="true"
          className={`absolute ${sizeClass.emoji} bg-white rounded-full leading-none shadow-sm border border-cream-200 flex items-center justify-center w-5 h-5`}
        >
          <span className="text-[11px]">{mood.emoji}</span>
        </span>
      )}

      {/* Tooltip — rendered via portal to avoid clipping */}
      {showTooltip && isHovered && mood && typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className="fixed pointer-events-none"
              role="tooltip"
              style={{
                top: tooltipPos.top - 36,
                left: tooltipPos.left - 70, // Center tooltip (assumes ~100px width)
                transform: 'translateX(-50%)',
                zIndex: 9999,
              }}
            >
              <div className="bg-ink text-white text-xs rounded-lg shadow-lg px-3 py-1.5 whitespace-nowrap">
                {name} - {mood.label}
                <span
                  aria-hidden="true"
                  className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-ink"
                />
              </div>
            </motion.div>
          </AnimatePresence>,
          document.body,
        )
      }
    </div>
  );
}
