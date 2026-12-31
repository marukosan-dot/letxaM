import React, { useRef, useState } from 'react';
import { ChevronUp, Pause, Play, SkipForward } from 'lucide-react';
import { MusicDockMode, MusicTrack } from '../lib/launcherTypes';
import { resolveMusicDockAfterSwipe } from '../lib/launcherLogic';
import { AudioSpectrumBars } from './AudioSpectrumBars';

interface MusicBottomBarProps {
  track: MusicTrack;
  playing: boolean;
  progressSec: number;
  dockMode: MusicDockMode;
  glassBlur: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onChangeDockMode: (next: MusicDockMode) => void;
  onGoHome: () => void;
  accentColor: string;
}

/**
 * Bottom "rayita" (home gesture indicator) that receives the minimized music card
 * when the user swipes down on the player, just like in the user's video.
 */
export const MusicBottomBar: React.FC<MusicBottomBarProps> = ({
  track,
  playing,
  progressSec,
  dockMode,
  glassBlur,
  onTogglePlay,
  onNext,
  onChangeDockMode,
  onGoHome,
  accentColor,
}) => {
  const startYRef = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  const progressPct = Math.min(100, Math.max(0, (progressSec / track.durationSec) * 100));

  const handlePointerDown = (e: React.PointerEvent) => {
    startYRef.current = e.clientY;
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const dy = e.clientY - startYRef.current;
    setDragOffset(Math.max(-36, Math.min(20, dy)));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const dy = e.clientY - startYRef.current;
    startYRef.current = null;
    setDragOffset(0);

    if (dy <= -28) {
      if (dockMode === 'bar') {
        onChangeDockMode('expanded');
      } else {
        onGoHome();
      }
    }
  };

  return (
    <div
      className="relative z-30 flex flex-col items-center justify-end pb-2.5 pt-1 px-4 select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startYRef.current = null;
        setDragOffset(0);
      }}
      style={{
        transform: `translateY(${dragOffset}px)`,
        transition: startYRef.current === null ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      }}
    >
      {dockMode === 'bar' ? (
        <div
          data-testid="music-rayita-bar"
          className="relative w-[224px] h-[36px] rounded-full flex items-center gap-2 pl-1.5 pr-2 text-white overflow-hidden cursor-grab active:cursor-grabbing shadow-lg transition-all duration-200"
          style={{
            background: 'linear-gradient(135deg, rgba(24,24,28,0.74), rgba(16,16,20,0.64))',
            backdropFilter: `blur(${Math.max(12, glassBlur)}px) saturate(160%)`,
            WebkitBackdropFilter: `blur(${Math.max(12, glassBlur)}px) saturate(160%)`,
            border: '1px solid rgba(255,255,255,0.28)',
          }}
        >
          {/* Progress hairline inside the bottom rayita */}
          <div
            className="absolute bottom-0 left-0 h-[2px] transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: accentColor }}
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => onChangeDockMode(resolveMusicDockAfterSwipe('bar', -60))}
            aria-label={`Expandir reproductor de ${track.title}`}
            className="flex items-center gap-2 min-w-0 flex-1 text-left focus-visible:outline-none"
          >
            <span
              className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverTo})`,
              }}
            >
              <AudioSpectrumBars
                playing={playing}
                count={3}
                heightClass="h-3"
                barWidthClass="w-[1.5px]"
              />
            </span>
            <span className="text-[11px] font-medium truncate text-white/95">{track.title}</span>
            <ChevronUp className="w-3.5 h-3.5 text-white/60 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            aria-label={playing ? 'Pausar música en barra inferior' : 'Reproducir música en barra inferior'}
            className="w-6 h-6 rounded-full bg-white/16 hover:bg-white/28 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-[1px]" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Siguiente canción"
            className="w-6 h-6 rounded-full hover:bg-white/18 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <SkipForward className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Barra inferior de inicio"
          className="group py-2 px-6 flex items-center justify-center cursor-pointer focus-visible:outline-none"
        >
          <span className="block w-[124px] h-[4.5px] rounded-full bg-white/80 group-hover:bg-white transition-colors shadow-sm" />
        </button>
      )}
    </div>
  );
};
