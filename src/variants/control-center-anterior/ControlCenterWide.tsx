import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ControlTileId, LauncherState, MusicTrack } from '../../lib/launcherTypes';
import { getSortedTiles, resolveMusicDockAfterSwipe } from '../../lib/launcherLogic';
import { renderControlIcon } from '../../components/GlassIcons';
import { AudioSpectrumBars } from '../../components/AudioSpectrumBars';

interface ControlCenterWideProps {
  state: LauncherState;
  track: MusicTrack;
  onClose: () => void;
  onToggleTile: (tileId: ControlTileId) => void;
  onToggleEditMode: () => void;
  onMoveTile: (tileId: ControlTileId, dir: 'up' | 'down') => void;
  onToggleTileVisibility: (tileId: ControlTileId) => void;
  onToggleTileSize: (tileId: ControlTileId) => void;
  onChangeBrightness: (v: number) => void;
  onChangeVolume: (v: number) => void;
  onDismissRedirectNotice: () => void;
  onEnableShizukuNow: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onMinimizeMusicToBar: () => void;
}

interface VerticalGlassSliderProps {
  value: number;
  min: number;
  max: number;
  label: string;
  icon: React.ReactNode;
  onChange: (value: number) => void;
  blurPx: number;
}

const VerticalGlassSlider: React.FC<VerticalGlassSliderProps> = ({
  value,
  min,
  max,
  label,
  icon,
  onChange,
  blurPx,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - (clientY - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(1, ratio));
    onChange(Math.round(min + clamped * (max - min)));
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
          e.preventDefault();
          onChange(Math.min(max, value + 5));
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
          e.preventDefault();
          onChange(Math.max(min, value - 5));
        }
      }}
      onPointerDown={(e) => {
        draggingRef.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientY(e.clientY);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      className="relative w-full h-full min-h-[126px] rounded-[26px] overflow-hidden select-none touch-none cursor-ns-resize border border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      style={{
        background: 'rgba(15,17,24,0.36)',
        backdropFilter: `blur(${Math.max(16, blurPx)}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${Math.max(16, blurPx)}px) saturate(165%)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 10px 24px rgba(0,0,0,0.18)',
      }}
    >
      <div
        className="absolute inset-x-0 bottom-0 transition-[height] duration-75"
        style={{
          height: `${pct}%`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.96), rgba(242,244,248,0.92))',
          boxShadow: '0 -2px 12px rgba(255,255,255,0.3)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center gap-0.5">
        <span className={pct > 24 ? 'text-neutral-800' : 'text-white/90'}>{icon}</span>
        <span
          className={`text-[9.5px] font-semibold tabular-nums ${
            pct > 14 ? 'text-neutral-700' : 'text-white/85'
          }`}
        >
          {value}%
        </span>
      </div>
    </div>
  );
};

const CONNECTIVITY_IDS: ControlTileId[] = ['airplane', 'mobileData', 'wifi', 'bluetooth'];

function getActiveTileColor(tileId: ControlTileId, accentColor: string): string {
  switch (tileId) {
    case 'mobileData':
      return '#10b981';
    case 'wifi':
      return '#0ea5e9';
    case 'bluetooth':
      return '#3b82f6';
    case 'airplane':
      return '#f59e0b';
    case 'flashlight':
      return '#f8fafc';
    case 'dnd':
      return '#6366f1';
    case 'hotspot':
      return '#22c55e';
    case 'batterySaver':
      return '#eab308';
    default:
      return accentColor;
  }
}

/**
 * Variante guardada en carpeta separada (`src/variants/control-center-anterior/`)
 * que conserva el diseño de botones anchos (2×1) del Centro de control anterior,
 * actualizado con el ecualizador real sincronizado al audio (FFT) y controles Shizuku directos.
 */
export const ControlCenterWide: React.FC<ControlCenterWideProps> = ({
  state,
  track,
  onClose,
  onToggleTile,
  onToggleEditMode,
  onMoveTile,
  onToggleTileVisibility,
  onToggleTileSize,
  onChangeBrightness,
  onChangeVolume,
  onDismissRedirectNotice,
  onEnableShizukuNow,
  onTogglePlay,
  onNext,
  onPrev,
  onMinimizeMusicToBar,
}) => {
  const startY = useRef<number | null>(null);
  const [musicDragY, setMusicDragY] = useState(0);

  const sorted = getSortedTiles(state.tiles);
  const blurPx = Math.max(18, state.appearance.glassBlur);
  const isDark = state.appearance.theme === 'dark';
  const shizukuActive = state.appearance.shizukuEnabled && state.appearance.shizukuPermissionGranted;

  const glassSurface: React.CSSProperties = {
    background: isDark
      ? 'linear-gradient(155deg, rgba(24,26,34,0.52), rgba(14,16,22,0.44))'
      : 'linear-gradient(155deg, rgba(255,255,255,0.28), rgba(20,18,24,0.26))',
    backdropFilter: `blur(${blurPx}px) saturate(180%)`,
    WebkitBackdropFilter: `blur(${blurPx}px) saturate(180%)`,
    border: '1px solid rgba(255,255,255,0.34)',
    boxShadow: 'inset 0 1px 0.5px rgba(255,255,255,0.55), 0 14px 32px rgba(0,0,0,0.22)',
  };

  const connectivityTiles = sorted.filter((t) => CONNECTIVITY_IDS.includes(t.id) && t.visible);
  const secondaryTiles = sorted.filter((t) => !CONNECTIVITY_IDS.includes(t.id) && t.visible);

  const handleMusicPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    startY.current = e.clientY;
  };
  const handleMusicPointerMove = (e: React.PointerEvent) => {
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    if (dy > 0) setMusicDragY(Math.min(72, dy));
  };
  const handleMusicPointerUp = () => {
    if (startY.current === null) return;
    const next = resolveMusicDockAfterSwipe('expanded', musicDragY, 36);
    startY.current = null;
    setMusicDragY(0);
    if (next === 'bar') onMinimizeMusicToBar();
  };

  return (
    <div
      data-testid="control-center"
      data-variant="wide"
      className="absolute inset-0 z-30 flex flex-col px-3.5 pt-12 pb-12 text-white animate-panel-right"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 80% 10%, rgba(16,18,28,0.54), rgba(6,8,14,0.62))'
          : 'radial-gradient(circle at 80% 10%, rgba(255,255,255,0.08), rgba(14,12,18,0.32))',
        backdropFilter: `blur(${blurPx + 8}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${blurPx + 8}px) saturate(165%)`,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-3 px-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[13px] font-semibold tracking-tight drop-shadow-sm whitespace-nowrap">
            Centro de control
          </span>
          <span className="text-[10px] text-white/75 whitespace-nowrap">
            · {shizukuActive ? 'Shizuku' : 'Ajustes'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleEditMode}
            aria-label={state.controlEditMode ? 'Finalizar edición de controles' : 'Editar controles'}
            className={`h-8 px-2.5 rounded-full flex items-center gap-1 text-[11px] font-medium transition-all cursor-pointer border ${
              state.controlEditMode
                ? 'bg-white text-neutral-900 border-white'
                : 'bg-white/18 hover:bg-white/28 text-white border-white/28'
            }`}
            style={{ backdropFilter: 'blur(12px)' }}
          >
            <Pencil className="w-3 h-3" />
            <span>{state.controlEditMode ? 'Listo' : 'Editar'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar centro de control"
            className="w-8 h-8 rounded-full bg-white/18 hover:bg-white/28 border border-white/28 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            style={{ backdropFilter: 'blur(12px)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-3 pb-3">
        {state.settingsRedirectNotice && (
          <div
            className="rounded-[22px] p-3 text-[11px] text-white border border-amber-300/50"
            style={{ background: 'rgba(180,83,9,0.52)', backdropFilter: 'blur(18px)' }}
          >
            <div className="font-semibold">
              Se abrió Ajustes para {state.settingsRedirectNotice.tileLabel}
            </div>
            <p className="text-white/90 mt-0.5 leading-snug">
              {state.settingsRedirectNotice.reason}
            </p>
            <div className="mt-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onEnableShizukuNow}
                className="px-3 py-1 rounded-full bg-white text-neutral-900 text-[10.5px] font-semibold cursor-pointer"
              >
                Activar Shizuku directo
              </button>
              <button
                type="button"
                onClick={onDismissRedirectNotice}
                className="text-[10.5px] text-white/85 hover:text-white cursor-pointer"
              >
                Omitir
              </button>
            </div>
          </div>
        )}

        {state.controlEditMode ? (
          <div className="flex flex-col gap-2">
            {sorted.map((tile, idx) => (
              <div
                key={tile.id}
                style={glassSurface}
                className={`rounded-[20px] px-3 py-2 flex items-center justify-between gap-2 ${
                  tile.visible ? '' : 'opacity-55'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-white/18 flex items-center justify-center shrink-0">
                    {renderControlIcon(tile.id, 'w-4 h-4')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold truncate">{tile.label}</div>
                    <div className="text-[10px] text-white/75">
                      {tile.size} · {tile.requiresPrivilege ? 'Shizuku' : 'Sistema'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleTileSize(tile.id)}
                    aria-label={`Cambiar tamaño de ${tile.label}`}
                    className="w-7 h-7 rounded-full bg-white/18 hover:bg-white/30 flex items-center justify-center cursor-pointer"
                  >
                    {tile.size === '2x1' ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveTile(tile.id, 'up')}
                    disabled={idx === 0}
                    aria-label={`Subir ${tile.label}`}
                    className="w-7 h-7 rounded-full bg-white/18 hover:bg-white/30 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveTile(tile.id, 'down')}
                    disabled={idx === sorted.length - 1}
                    aria-label={`Bajar ${tile.label}`}
                    className="w-7 h-7 rounded-full bg-white/18 hover:bg-white/30 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTileVisibility(tile.id)}
                    aria-label={`${tile.visible ? 'Ocultar' : 'Mostrar'} ${tile.label}`}
                    className="w-7 h-7 rounded-full bg-white/18 hover:bg-white/30 flex items-center justify-center cursor-pointer"
                  >
                    {tile.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div
                style={glassSurface}
                className="rounded-[28px] p-2.5 grid grid-cols-2 gap-2 place-items-center aspect-square"
              >
                {connectivityTiles.map((tile) => {
                  const isOn = state.toggles[tile.id];
                  const activeBg = getActiveTileColor(tile.id, state.appearance.accentColor);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      data-testid={`tile-${tile.id}`}
                      aria-pressed={isOn}
                      aria-label={`${tile.label}: ${isOn ? tile.activeLabel : tile.inactiveLabel}`}
                      onClick={() => onToggleTile(tile.id)}
                      className="group relative w-[52px] h-[52px] rounded-full flex flex-col items-center justify-center transition-all active:scale-92 cursor-pointer border"
                      style={{
                        background: isOn ? activeBg : 'rgba(255,255,255,0.16)',
                        borderColor: isOn ? 'rgba(255,255,255,0.48)' : 'rgba(255,255,255,0.18)',
                      }}
                    >
                      {renderControlIcon(tile.id, 'w-5 h-5')}
                      {tile.id === 'mobileData' && isOn && (
                        <span className="text-[7px] font-bold leading-none mt-0.5 tracking-tight">
                          5G
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                data-testid="music-expanded-card"
                onPointerDown={handleMusicPointerDown}
                onPointerMove={handleMusicPointerMove}
                onPointerUp={handleMusicPointerUp}
                onPointerCancel={() => {
                  startY.current = null;
                  setMusicDragY(0);
                }}
                style={{
                  ...glassSurface,
                  transform: `translateY(${musicDragY}px) scale(${1 - musicDragY * 0.002})`,
                  transition: startY.current === null ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                }}
                className="rounded-[28px] p-3 flex flex-col justify-between aspect-square select-none touch-none"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div
                    className="w-10 h-10 rounded-[12px] shrink-0 shadow-md flex items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverTo})`,
                    }}
                  >
                    <AudioSpectrumBars
                      playing={state.music.playing}
                      count={4}
                      heightClass="h-4"
                      barWidthClass="w-[2px]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onMinimizeMusicToBar}
                    title="Enviar música a la rayita inferior"
                    aria-label="Minimizar música a la rayita inferior"
                    className="h-6 px-1.5 rounded-full bg-white/18 hover:bg-white/30 text-[9.5px] font-medium flex items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>

                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold leading-tight truncate text-white drop-shadow-sm">
                    {track.title}
                  </div>
                  <div className="text-[10.5px] text-white/80 truncate">{track.artist}</div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Canción anterior"
                    className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <SkipBack className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={state.music.playing ? 'Pausar música' : 'Reproducir música'}
                    className="w-9 h-9 rounded-full bg-white text-neutral-900 hover:bg-white/90 flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
                  >
                    {state.music.playing ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Siguiente canción"
                    className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5 items-stretch">
              <div className="col-span-2 grid grid-cols-2 gap-2.5">
                {secondaryTiles.slice(0, 4).map((tile) => {
                  const isOn = state.toggles[tile.id];
                  const activeBg = getActiveTileColor(tile.id, state.appearance.accentColor);
                  const isWhiteOn = isOn && tile.id === 'flashlight';
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      data-testid={`tile-${tile.id}`}
                      aria-pressed={isOn}
                      aria-label={`${tile.label}: ${isOn ? tile.activeLabel : tile.inactiveLabel}`}
                      onClick={() => onToggleTile(tile.id)}
                      className="rounded-full aspect-square w-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-92 cursor-pointer"
                      style={{
                        background: isOn ? activeBg : glassSurface.background,
                        backdropFilter: `blur(${blurPx}px) saturate(175%)`,
                        WebkitBackdropFilter: `blur(${blurPx}px) saturate(175%)`,
                        border: isOn
                          ? '1px solid rgba(255,255,255,0.55)'
                          : '1px solid rgba(255,255,255,0.32)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 18px rgba(0,0,0,0.18)',
                        color: isWhiteOn ? '#111827' : '#ffffff',
                      }}
                    >
                      {renderControlIcon(tile.id, 'w-5 h-5')}
                    </button>
                  );
                })}
              </div>

              <VerticalGlassSlider
                value={state.brightness}
                min={25}
                max={100}
                label="Brillo de pantalla"
                icon={<Sun className="w-4 h-4" />}
                onChange={onChangeBrightness}
                blurPx={blurPx}
              />
              <VerticalGlassSlider
                value={state.volume}
                min={0}
                max={100}
                label="Volumen multimedia"
                icon={state.volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                onChange={onChangeVolume}
                blurPx={blurPx}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {secondaryTiles.slice(4).map((tile) => {
                const isOn = state.toggles[tile.id];
                const activeBg = getActiveTileColor(tile.id, state.appearance.accentColor);
                const isWhiteOn = isOn && tile.id === 'flashlight';
                return (
                  <button
                    key={tile.id}
                    type="button"
                    data-testid={`tile-${tile.id}`}
                    aria-pressed={isOn}
                    aria-label={`${tile.label}: ${isOn ? tile.activeLabel : tile.inactiveLabel}`}
                    onClick={() => onToggleTile(tile.id)}
                    className="h-[58px] rounded-[24px] px-3 flex items-center gap-2.5 text-left transition-all active:scale-[0.97] cursor-pointer"
                    style={{
                      background: isOn ? activeBg : glassSurface.background,
                      backdropFilter: `blur(${blurPx}px) saturate(175%)`,
                      WebkitBackdropFilter: `blur(${blurPx}px) saturate(175%)`,
                      border: isOn
                        ? '1px solid rgba(255,255,255,0.52)'
                        : '1px solid rgba(255,255,255,0.32)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 20px rgba(0,0,0,0.16)',
                      color: isWhiteOn ? '#111827' : '#ffffff',
                    }}
                  >
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isWhiteOn ? 'bg-neutral-900/12' : isOn ? 'bg-white/24' : 'bg-white/16'
                      }`}
                    >
                      {renderControlIcon(tile.id, 'w-4 h-4')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-semibold leading-tight truncate">
                        {tile.label}
                      </div>
                      <div
                        className={`text-[9.5px] truncate mt-0.5 ${
                          isWhiteOn ? 'text-neutral-700' : 'text-white/80'
                        }`}
                      >
                        {isOn ? tile.activeLabel : tile.inactiveLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
