import React from 'react';
import { Check, Music, ShieldAlert } from 'lucide-react';
import { MusicTrack, ShizukuLogEntry } from '../lib/launcherTypes';
import { AudioSpectrumBars } from './AudioSpectrumBars';

interface DynamicIslandProps {
  track: MusicTrack;
  playing: boolean;
  lastLog: ShizukuLogEntry | null;
  showFeedback: boolean;
  onExpandMusic: () => void;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  track,
  playing,
  lastLog,
  showFeedback,
  onExpandMusic,
}) => {
  const showToast = showFeedback && lastLog;

  return (
    <button
      type="button"
      onClick={onExpandMusic}
      aria-label={
        showToast
          ? `Confirmación rápida: ${lastLog.label}`
          : playing
          ? `Reproduciendo ${track.title}. Abrir reproductor`
          : 'Abrir controles de música'
      }
      className="relative z-40 h-[30px] rounded-full bg-black/95 text-white flex items-center justify-between gap-2 px-2.5 shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer"
      style={{
        minWidth: showToast ? 176 : playing ? 116 : 96,
        maxWidth: 204,
      }}
    >
      {showToast ? (
        <div className="flex items-center gap-1.5 text-[10.5px] font-medium whitespace-nowrap overflow-hidden">
          {lastLog.mode === 'shizuku' ? (
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          )}
          <span className="truncate">{lastLog.label}</span>
        </div>
      ) : (
        <>
          <div
            className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverTo})`,
            }}
          >
            <Music className="w-2.5 h-2.5 text-white" />
          </div>
          <div className="w-2 h-2 rounded-full bg-neutral-800 border border-neutral-700 shrink-0" aria-hidden="true" />
          <AudioSpectrumBars
            playing={playing}
            count={5}
            heightClass="h-3.5"
            barWidthClass="w-[2px]"
            colors={['#fb7185', '#fb923c', '#fde047', '#f472b6', '#ffffff']}
          />
        </>
      )}
    </button>
  );
};
