import React, { useEffect, useState } from 'react';
import { ambientAudio } from '../lib/audioEngine';
import { createIdleLevels } from '../lib/audioAnalyzer';

interface AudioSpectrumBarsProps {
  playing: boolean;
  count?: number;
  heightClass?: string;
  barWidthClass?: string;
  colorClass?: string;
  colors?: string[];
  className?: string;
}

/**
 * Real-time FFT-synchronized equalizer bars.
 * Reads live frequency bins from `ambientAudio.getBarLevels(count)` via requestAnimationFrame.
 * When paused or muted, bars decay cleanly down to a flat resting baseline — never random jitter.
 */
export const AudioSpectrumBars: React.FC<AudioSpectrumBarsProps> = ({
  playing,
  count = 4,
  heightClass = 'h-3.5',
  barWidthClass = 'w-[2px]',
  colorClass = 'bg-white',
  colors,
  className = '',
}) => {
  const [levels, setLevels] = useState<number[]>(() => createIdleLevels(count, 0.16));

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setLevels(createIdleLevels(count, playing ? 0.55 : 0.16));
      return;
    }

    let rafId = 0;
    let active = true;

    const tick = () => {
      if (!active) return;
      const next = ambientAudio.getBarLevels(count);
      setLevels(next);
      // Keep animating while playing OR until bars finish decaying back to resting baseline
      const stillMoving = playing || next.some((v) => v > 0.14);
      if (stillMoving) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [playing, count]);

  return (
    <div
      className={`flex items-center justify-center gap-[2px] ${heightClass} ${className}`}
      aria-hidden="true"
      data-testid="audio-spectrum-bars"
    >
      {levels.map((level, i) => {
        const bg = colors?.[i % colors.length];
        return (
          <span
            key={i}
            className={`${barWidthClass} rounded-full transition-[height] duration-75 ${bg ? '' : colorClass}`}
            style={{
              height: `${Math.round(Math.max(16, Math.min(100, level * 100)))}%`,
              opacity: playing ? Math.min(1, 0.65 + level * 0.35) : 0.5,
              backgroundColor: bg,
            }}
          />
        );
      })}
    </div>
  );
};
