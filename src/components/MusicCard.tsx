import React, { useRef, useState } from 'react';
import { ChevronDown, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { MusicTrack } from '../lib/launcherTypes';
import { formatDuration, resolveMusicDockAfterSwipe } from '../lib/launcherLogic';
import { AudioSpectrumBars } from './AudioSpectrumBars';

interface MusicCardProps {
  track: MusicTrack;
  playing: boolean;
  progressSec: number;
  glassBlur: number;
  glassOpacity: number;
  accentColor: string;
  compact?: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onMinimizeToBar: () => void;
}

export const MusicCard: React.FC<MusicCardProps> = ({
  track,
  playing,
  progressSec,
  glassBlur,
  glassOpacity,
  accentColor,
  compact = false,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onMinimizeToBar,
}) => {
  const startY = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) return;
    startY.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    if (dy > 0) setDragY(Math.min(72, dy));
  };

  const handlePointerUp = () => {
    if (startY.current === null) return;
    const nextMode = resolveMusicDockAfterSwipe('expanded', dragY, 38);
    startY.current = null;
    setDragY(0);
    if (nextMode === 'bar') {
      onMinimizeToBar();
    }
  };

  const alpha = Math.max(0.18, Math.min(0.65, glassOpacity / 100));

  return (
    <div
      data-testid="music-expanded-card"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startY.current = null;
        setDragY(0);
      }}
      className={`rounded-[24px] text-white select-none touch-none ${compact ? 'p-3' : 'p-3.5'} transition-all duration-150`}
      style={{
        background: `linear-gradient(145deg, rgba(255,255,255,${(alpha * 0.62).toFixed(2)}), rgba(15,23,42,${Math.max(0.32, alpha * 0.92).toFixed(2)}))`,
        backdropFilter: `blur(${glassBlur}px) saturate(160%)`,
        WebkitBackdropFilter: `blur(${glassBlur}px) saturate(160%)`,
        border: '1px solid rgba(255,255,255,0.28)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.42), 0 12px 26px rgba(0,0,0,0.24)',
        transform: `translateY(${dragY}px) scale(${1 - dragY * 0.0018})`,
        opacity: 1 - dragY * 0.006,
      }}
    >
      {/* Top row with cover, metadata and swipe-down affordance */}
      <div className="flex items-center gap-2.5">
        <div
          className={`${compact ? 'w-10 h-10 rounded-[12px]' : 'w-11 h-11 rounded-[14px]'} shrink-0 flex items-center justify-center shadow-md`}
          style={{
            background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverTo})`,
          }}
        >
          <AudioSpectrumBars
            playing={playing}
            count={4}
            heightClass="h-4"
            barWidthClass="w-[2.5px]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold leading-tight truncate text-white">{track.title}</div>
          <div className="text-[11px] text-white/75 truncate">{track.artist}</div>
        </div>

        <button
          type="button"
          onClick={onMinimizeToBar}
          title="Desliza abajo o pulsa para enviar a la rayita inferior"
          aria-label="Minimizar música a la rayita inferior"
          className="h-8 px-2 rounded-full bg-white/14 hover:bg-white/24 text-white flex items-center gap-1 text-[10px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          <span>Bajar</span>
        </button>
      </div>

      {/* Progress slider */}
      <div className="mt-2.5">
        <input
          type="range"
          min={0}
          max={track.durationSec}
          value={progressSec}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Progreso de reproducción"
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/25"
          style={{ accentColor }}
        />
        <div className="flex items-center justify-between text-[10px] text-white/70 mt-1 tabular-nums">
          <span>{formatDuration(progressSec)}</span>
          <span>{formatDuration(track.durationSec)}</span>
        </div>
      </div>

      {/* Playback controls */}
      <div className="mt-1.5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Canción anterior"
          className="w-8 h-8 rounded-full hover:bg-white/16 flex items-center justify-center transition-colors cursor-pointer"
        >
          <SkipBack className="w-4 h-4 fill-current" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? 'Pausar música' : 'Reproducir música'}
          className="w-9 h-9 rounded-full bg-white text-neutral-900 hover:bg-white/90 flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer"
        >
          {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Siguiente canción"
          className="w-8 h-8 rounded-full hover:bg-white/16 flex items-center justify-center transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4 fill-current" />
        </button>
      </div>
    </div>
  );
};
