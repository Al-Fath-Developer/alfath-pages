'use client';

import { useEffect, useRef, useState } from 'react';

import AvatarWithMood from '@/components/internal/shell/AvatarWithMood';
import { useApi } from '@/lib/use-api';

export default function MoodTimWidget() {
  const { data } = useApi<any>('/api/kader?limit=12');
  const kaderList = (data as any)?.data ?? [];

  const team = kaderList.map((k: any) => ({
    id: k.id,
    name: k.name,
    currentMood: k.currentMood || 'okay',
  }));

  const [dupCount, setDupCount] = useState(4);
  const animRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = window.innerWidth;
    setDupCount(w < 640 ? 3 : w < 1024 ? 4 : 5);
  }, []);

  useEffect(() => {
    if (!animRef.current || team.length === 0) return;
    animRef.current.style.animation = 'none';
    void animRef.current.offsetHeight;
    animRef.current.style.animation = `scrollMood ${team.length * 4}s linear infinite`;
  }, [team.length, dupCount]);

  if (team.length === 0) return null;

  const duplicated = Array.from({ length: dupCount }, () => team).flat();
  const translateX = -(team.length * 44 + (team.length - 1) * 12);

  return (
    <div className="relative rounded-xl bg-white shadow-sm border border-cream-100 overflow-visible"
      style={{ maskImage: 'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)' }}>
      <div className="flex items-center py-4 overflow-visible">
        <style>{`@keyframes scrollMood { 0% { transform: translateX(0); } 100% { transform: translateX(${translateX}px); } }`}</style>
        <div ref={animRef} className="flex items-center gap-3 px-3 overflow-visible" style={{ whiteSpace: 'nowrap', willChange: 'transform' }}>
          {duplicated.map((member, i) => (
            <AvatarWithMood key={`${member.id}-${i}`} name={member.name} moodId={member.currentMood} size="sm" showTooltip />
          ))}
        </div>
      </div>
    </div>
  );
}
