import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Heart,
  Lock,
  Music,
  Pause,
  Play,
  Plus,
  Power,
  Radio,
  SkipBack,
  SkipForward,
  Sun,
  Upload,
  Volume1,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import {
  ControlTileId,
  LauncherState,
  MusicTrack,
} from '../lib/launcherTypes';
import {
  formatDuration,
  formatSpanishDate,
  getSortedTiles,
  resolveMusicDockAfterSwipe,
} from '../lib/launcherLogic';
import { renderControlIcon } from './GlassIcons';
import { AudioSpectrumBars } from './AudioSpectrumBars';

interface ControlCenterProps {
  state: LauncherState;
  now: Date;
  track: MusicTrack;
  localTrackActive: boolean;
  onClose: () => void;
  onLockScreen: () => void;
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
  onSeek: (sec: number) => void;
  onMinimizeMusicToBar: () => void;
  onLoadLocalAudio: (file: File) => void;
}

type ControlSubView = 'main' | 'connectivity' | 'wifi-list' | 'bt-list' | 'music-full' | 'power';

const SAVED_WIFI_NETWORKS = [
  { id: 'w1', name: 'Fibra Hogar 5G', signal: 'Excelente', connected: true },
  { id: 'w2', name: 'CristalNet_Oficina', signal: 'Fuerte', connected: false },
  { id: 'w3', name: 'Invitados_Casa', signal: 'Media', connected: false },
];

const BT_DEVICES = [
  { id: 'b1', name: 'Audífonos', status: 'Conectado · 92%', connected: true },
  { id: 'b2', name: 'Altavoz Sala', status: 'Disponible', connected: false },
  { id: 'b3', name: 'Auto Multimedia', status: 'Guardado', connected: false },
];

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
    const next = Math.round(min + clamped * (max - min));
    onChange(next);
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
      className="relative w-full h-full min-h-[132px] rounded-[28px] overflow-hidden select-none touch-none cursor-ns-resize border border-white/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      style={{
        background: 'rgba(18, 20, 28, 0.34)',
        backdropFilter: `blur(${Math.max(16, blurPx)}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${Math.max(16, blurPx)}px) saturate(165%)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.34), 0 10px 24px rgba(0,0,0,0.2)',
      }}
    >
      {/* Luminous white liquid fill rising from bottom */}
      <div
        className="absolute inset-x-0 bottom-0 transition-[height] duration-75"
        style={{
          height: `${pct}%`,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.97), rgba(241,245,249,0.92))',
          boxShadow: '0 -2px 12px rgba(255,255,255,0.32)',
        }}
      />

      {/* Embedded icon at bottom matching Video 1 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3.5 flex flex-col items-center">
        <span className={pct > 20 ? 'text-neutral-800' : 'text-white/92'}>{icon}</span>
      </div>
    </div>
  );
};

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
      return '#ffffff';
    case 'rotation':
      return '#f43f5e';
    case 'dnd':
      return '#6366f1';
    case 'hotspot':
      return '#22c55e';
    case 'batterySaver':
      return '#eab308';
    case 'darkMode':
      return '#ffffff';
    default:
      return accentColor;
  }
}

/**
 * Right-side Liquid Glass Control Center matching Video 1 & Video 4:
 * - Top '+' (Edit/Add/Reorder controls) and Power button
 * - 2x2 Connectivity Glass Island with mini 2x2 sub-cluster that EXPANDS into a full
 *   Connectivity Folder + Wi-Fi network list / Bluetooth device list (direct Shizuku!)
 * - Music Glass Tile with REAL FFT AudioSpectrumBars (tapping opens full frosted Music Player!)
 * - Vertical liquid-glass Brightness & Volume sliders
 * - Right-edge page dots (Principal / Conectividad / Música)
 * - Swipe down on music card sends it smoothly to the bottom rayita
 */
export const ControlCenter: React.FC<ControlCenterProps> = ({
  state,
  now,
  track,
  localTrackActive,
  onClose,
  onLockScreen,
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
  onSeek,
  onMinimizeMusicToBar,
  onLoadLocalAudio,
}) => {
  const startY = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [musicDragY, setMusicDragY] = useState(0);
  const [subView, setSubView] = useState<ControlSubView>('main');
  const [selectedWifi, setSelectedWifi] = useState('Fibra Hogar 5G');
  const [selectedBt, setSelectedBt] = useState('Audífonos');

  const sorted = getSortedTiles(state.tiles);
  const hiddenTiles = sorted.filter((t) => !t.visible);
  const blurPx = Math.max(20, state.appearance.glassBlur);
  const isDark = state.appearance.theme === 'dark';
  const shizukuActive = state.appearance.shizukuEnabled && state.appearance.shizukuPermissionGranted;
  const remainingSec = Math.max(0, track.durationSec - state.music.progressSec);

  const shortDate = formatSpanishDate(now).replace(' de ', ' ');

  const glassSurface: React.CSSProperties = {
    background: isDark
      ? 'linear-gradient(155deg, rgba(28,32,42,0.52), rgba(14,16,24,0.44))'
      : 'linear-gradient(155deg, rgba(255,255,255,0.24), rgba(18,18,26,0.3))',
    backdropFilter: `blur(${blurPx}px) saturate(185%)`,
    WebkitBackdropFilter: `blur(${blurPx}px) saturate(185%)`,
    border: '1px solid rgba(255,255,255,0.3)',
    boxShadow: 'inset 0 1px 0.5px rgba(255,255,255,0.48), 0 14px 32px rgba(0,0,0,0.24)',
  };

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
    const dy = musicDragY;
    startY.current = null;
    setMusicDragY(0);
    if (dy >= 36) {
      const next = resolveMusicDockAfterSwipe('expanded', dy, 36);
      if (next === 'bar') onMinimizeMusicToBar();
    } else if (dy <= 6) {
      // Short tap on card opens Video 4 style full expanded frosted music player!
      setSubView('music-full');
    }
  };

  const connectivityFolderTiles: ControlTileId[] = [
    'airplane',
    'hotspot',
    'wifi',
    'mobileData',
    'bluetooth',
    'location',
    'nfc',
    'batterySaver',
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onLoadLocalAudio(file);
    e.target.value = '';
  };

  return (
    <div
      data-testid="control-center"
      className="absolute inset-0 z-30 flex flex-col px-3.5 pt-11 pb-11 text-white animate-panel-right"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 78% 14%, rgba(20,24,38,0.58), rgba(6,8,14,0.72))'
          : 'radial-gradient(circle at 78% 14%, rgba(255,255,255,0.08), rgba(10,12,20,0.44))',
        backdropFilter: `blur(${blurPx + 10}px) saturate(170%)`,
        WebkitBackdropFilter: `blur(${blurPx + 10}px) saturate(170%)`,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Top Chrome matching Video 1: '+' on left, Power & Close on right */}
      <div className="flex items-center justify-between gap-2 mb-1.5 px-0.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSubView('main');
              onToggleEditMode();
            }}
            aria-label={state.controlEditMode ? 'Guardar organización' : 'Editar o agregar controles'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
              state.controlEditMode
                ? 'bg-white text-neutral-900 border-white'
                : 'bg-white/16 hover:bg-white/26 text-white border-white/26'
            }`}
            style={{ backdropFilter: 'blur(14px)' }}
          >
            {state.controlEditMode ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
          <span className="text-[11px] font-medium text-white/85">
            {shortDate} · {shizukuActive ? 'Shizuku' : 'Ajustes'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubView((v) => (v === 'power' ? 'main' : 'power'))}
            aria-label="Menú de energía"
            className="w-8 h-8 rounded-full bg-white/16 hover:bg-white/26 border border-white/26 flex items-center justify-center cursor-pointer transition-colors"
            style={{ backdropFilter: 'blur(14px)' }}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar centro de control"
            className="w-8 h-8 rounded-full bg-white/16 hover:bg-white/26 border border-white/26 flex items-center justify-center cursor-pointer transition-colors"
            style={{ backdropFilter: 'blur(14px)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right-edge Vertical Micro Rail matching Video 1 (heart / music / connectivity dots) */}
      {!state.controlEditMode && subView !== 'power' && (
        <div
          className="absolute right-1 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2 py-2 px-0.5"
          aria-label="Páginas del centro de control"
        >
          <button
            type="button"
            onClick={() => setSubView('main')}
            aria-label="Página principal de control"
            className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              subView === 'main' ? 'text-white scale-110' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Heart className={`w-2.5 h-2.5 ${subView === 'main' ? 'fill-white' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setSubView('music-full')}
            aria-label="Página de música completa"
            className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              subView === 'music-full' ? 'text-white scale-110' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Music className="w-2.5 h-2.5" />
          </button>
          <button
            type="button"
            onClick={() => setSubView('connectivity')}
            aria-label="Página de conectividad"
            className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              subView === 'connectivity' || subView === 'wifi-list' || subView === 'bt-list'
                ? 'text-white scale-110'
                : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Radio className="w-2.5 h-2.5" />
          </button>
        </div>
      )}

      {/* Power Quick Sheet */}
      {subView === 'power' && (
        <div className="my-auto flex flex-col gap-3 px-2 animate-slide-up-soft">
          <div style={glassSurface} className="rounded-[28px] p-4 flex flex-col gap-2.5">
            <h3 className="text-[14px] font-semibold text-center mb-1">Energía y sesión</h3>
            <button
              type="button"
              onClick={() => {
                setSubView('main');
                onLockScreen();
              }}
              className="h-12 rounded-2xl bg-white/16 hover:bg-white/26 border border-white/24 flex items-center justify-center gap-2 text-[13px] font-semibold cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Bloquear pantalla</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('main');
                onClose();
              }}
              className="h-10 rounded-2xl bg-white/8 hover:bg-white/16 text-[12px] text-white/85 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Settings Redirect Alert (ONLY when Shizuku is disabled!) */}
      {state.settingsRedirectNotice && subView !== 'power' && (
        <div
          className="rounded-[20px] p-2.5 mb-2 text-[10.5px] text-white border border-amber-300/50"
          style={{
            background: 'rgba(180,83,9,0.58)',
            backdropFilter: 'blur(18px)',
          }}
        >
          <div className="font-semibold">
            Ajustes requerido para {state.settingsRedirectNotice.tileLabel}
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <button
              type="button"
              onClick={onEnableShizukuNow}
              className="px-2.5 py-1 rounded-full bg-white text-neutral-900 text-[10px] font-semibold cursor-pointer"
            >
              Activar Shizuku directo
            </button>
            <button
              type="button"
              onClick={onDismissRedirectNotice}
              className="text-[10px] text-white/85 cursor-pointer"
            >
              Omitir
            </button>
          </div>
        </div>
      )}

      {/* EDIT / REORDER MODE matching Video 1 (00:18 - 00:35) */}
      {state.controlEditMode && subView !== 'power' ? (
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2 pr-1">
          <div className="text-[11px] text-white/75 px-1 mb-0.5">
            Edita el orden, tamaño o visibilidad de cada control:
          </div>
          {sorted.map((tile, idx) => (
            <div
              key={tile.id}
              style={glassSurface}
              className={`rounded-[22px] px-3 py-2 flex items-center justify-between gap-2 ${
                tile.visible ? '' : 'opacity-50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onToggleTileVisibility(tile.id)}
                  aria-label={`${tile.visible ? 'Ocultar' : 'Agregar'} ${tile.label}`}
                  className="w-6 h-6 rounded-full bg-white/22 hover:bg-white/35 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  {tile.visible ? (
                    <span className="w-2.5 h-[2px] rounded-full bg-white" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                </button>
                <span className="w-7 h-7 rounded-full bg-white/14 flex items-center justify-center shrink-0">
                  {renderControlIcon(tile.id, 'w-3.5 h-3.5')}
                </span>
                <div className="min-w-0">
                  <div className="text-[11.5px] font-semibold truncate">{tile.label}</div>
                  <div className="text-[9.5px] text-white/65">
                    {tile.size} · {tile.requiresPrivilege ? 'Shizuku' : 'Sistema'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleTileSize(tile.id)}
                  className="h-6 px-2 rounded-full bg-white/14 hover:bg-white/24 text-[9.5px] font-semibold cursor-pointer"
                >
                  {tile.size}
                </button>
                <button
                  type="button"
                  onClick={() => onMoveTile(tile.id, 'up')}
                  disabled={idx === 0}
                  aria-label={`Subir ${tile.label}`}
                  className="w-6 h-6 rounded-full bg-white/14 hover:bg-white/26 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveTile(tile.id, 'down')}
                  disabled={idx === sorted.length - 1}
                  aria-label={`Bajar ${tile.label}`}
                  className="w-6 h-6 rounded-full bg-white/14 hover:bg-white/26 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
          {hiddenTiles.length > 0 && (
            <div className="text-[10.5px] text-center text-white/65 pt-1">
              Pulsa + para volver a añadir controles ocultos
            </div>
          )}
        </div>
      ) : null}

      {/* EXPANDED CONNECTIVITY FOLDER (matching Video 1 00:07 / 00:10 / 00:36!) */}
      {!state.controlEditMode && subView === 'connectivity' && (
        <div
          data-testid="connectivity-folder"
          className="flex-1 flex flex-col gap-2.5 pr-3 overflow-y-auto no-scrollbar animate-slide-up-soft"
        >
          <button
            type="button"
            onClick={() => setSubView('main')}
            className="self-start h-7 px-2.5 rounded-full bg-white/16 hover:bg-white/26 flex items-center gap-1 text-[11px] font-medium cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Volver</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            {connectivityFolderTiles.map((id) => {
              const tile = state.tiles.find((t) => t.id === id);
              if (!tile) return null;
              const isOn = state.toggles[id];
              const activeBg = getActiveTileColor(id, state.appearance.accentColor);
              const hasSubMenu = id === 'wifi' || id === 'bluetooth';
              return (
                <div
                  key={id}
                  style={glassSurface}
                  className="rounded-[24px] p-3 flex flex-col justify-between min-h-[82px]"
                >
                  <div className="flex items-start justify-between">
                    <button
                      type="button"
                      data-testid={`tile-${id}`}
                      aria-pressed={isOn}
                      onClick={() => onToggleTile(id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-all active:scale-92 border"
                      style={{
                        background: isOn ? activeBg : 'rgba(255,255,255,0.16)',
                        borderColor: isOn ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.18)',
                      }}
                    >
                      {renderControlIcon(id, 'w-4.5 h-4.5')}
                    </button>
                    {hasSubMenu && (
                      <button
                        type="button"
                        onClick={() => setSubView(id === 'wifi' ? 'wifi-list' : 'bt-list')}
                        aria-label={`Ver lista de ${tile.label}`}
                        className="w-6 h-6 rounded-full hover:bg-white/20 flex items-center justify-center text-white/75 cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleTile(id)}
                    className="text-left mt-1.5 cursor-pointer"
                  >
                    <div className="text-[11.5px] font-semibold leading-tight truncate">
                      {tile.label}
                    </div>
                    <div className="text-[9.5px] text-white/72 truncate mt-0.5">
                      {id === 'wifi' && isOn
                        ? selectedWifi
                        : id === 'bluetooth' && isOn
                        ? selectedBt
                        : isOn
                        ? tile.activeLabel
                        : tile.inactiveLabel}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* INLINE WI-FI NETWORK PICKER (matching Video 1 00:11!) */}
      {!state.controlEditMode && subView === 'wifi-list' && (
        <div
          data-testid="wifi-list-sheet"
          className="flex-1 flex flex-col gap-2.5 pr-3 animate-slide-up-soft"
        >
          <button
            type="button"
            onClick={() => setSubView('connectivity')}
            className="self-start h-7 px-2.5 rounded-full bg-white/16 hover:bg-white/26 flex items-center gap-1 text-[11px] font-medium cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Conectividad</span>
          </button>

          <div style={glassSurface} className="rounded-[26px] p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between pb-2 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    state.toggles.wifi ? 'bg-sky-500 text-white' : 'bg-white/15 text-white/70'
                  }`}
                >
                  <Wifi className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[13px] font-semibold">Wi-Fi</div>
                  <div className="text-[10px] text-white/70">
                    {state.toggles.wifi ? `Conectado a ${selectedWifi}` : 'Desactivado'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleTile('wifi')}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer ${
                  state.toggles.wifi ? 'bg-white text-neutral-900' : 'bg-white/18 text-white'
                }`}
              >
                {state.toggles.wifi ? 'On' : 'Off'}
              </button>
            </div>

            {SAVED_WIFI_NETWORKS.map((net) => {
              const isSelected = state.toggles.wifi && selectedWifi === net.name;
              return (
                <button
                  key={net.id}
                  type="button"
                  onClick={() => {
                    setSelectedWifi(net.name);
                    if (!state.toggles.wifi) onToggleTile('wifi');
                  }}
                  className={`w-full rounded-2xl px-3 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-white/20' : 'hover:bg-white/12'
                  }`}
                >
                  <div>
                    <div className="text-[12px] font-semibold">{net.name}</div>
                    <div className="text-[9.5px] text-white/68">
                      {isSelected ? 'Conectado ahora' : `Señal ${net.signal}`}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-sky-300" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* INLINE BLUETOOTH DEVICE PICKER */}
      {!state.controlEditMode && subView === 'bt-list' && (
        <div
          data-testid="bt-list-sheet"
          className="flex-1 flex flex-col gap-2.5 pr-3 animate-slide-up-soft"
        >
          <button
            type="button"
            onClick={() => setSubView('connectivity')}
            className="self-start h-7 px-2.5 rounded-full bg-white/16 hover:bg-white/26 flex items-center gap-1 text-[11px] font-medium cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Conectividad</span>
          </button>

          <div style={glassSurface} className="rounded-[26px] p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between pb-2 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    state.toggles.bluetooth ? 'bg-blue-500 text-white' : 'bg-white/15 text-white/70'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[13px] font-semibold">Bluetooth</div>
                  <div className="text-[10px] text-white/70">
                    {state.toggles.bluetooth ? selectedBt : 'Apagado'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleTile('bluetooth')}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold cursor-pointer ${
                  state.toggles.bluetooth ? 'bg-white text-neutral-900' : 'bg-white/18 text-white'
                }`}
              >
                {state.toggles.bluetooth ? 'On' : 'Off'}
              </button>
            </div>

            {BT_DEVICES.map((dev) => {
              const isSelected = state.toggles.bluetooth && selectedBt === dev.name;
              return (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => {
                    setSelectedBt(dev.name);
                    if (!state.toggles.bluetooth) onToggleTile('bluetooth');
                  }}
                  className={`w-full rounded-2xl px-3 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-white/20' : 'hover:bg-white/12'
                  }`}
                >
                  <div>
                    <div className="text-[12px] font-semibold">{dev.name}</div>
                    <div className="text-[9.5px] text-white/68">
                      {isSelected ? 'Conectado ahora' : dev.status}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-blue-300" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FULL EXPANDED MUSIC PLAYER SHEET (matching Video 1 00:36 & Video 4!) */}
      {!state.controlEditMode && subView === 'music-full' && (
        <div
          data-testid="music-fullscreen-sheet"
          className="flex-1 flex flex-col justify-between pr-3 py-1 animate-slide-up-soft"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSubView('main')}
              className="h-7 px-2.5 rounded-full bg-white/16 hover:bg-white/26 flex items-center gap-1 text-[11px] font-medium cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Control</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-7 px-2.5 rounded-full bg-white/16 hover:bg-white/26 border border-white/22 flex items-center gap-1 text-[10.5px] font-medium cursor-pointer"
              title="Carga un MP3/WAV real para sincronizar el ecualizador"
            >
              <Upload className="w-3 h-3" />
              <span>{localTrackActive ? 'Cambiar audio' : 'Cargar audio'}</span>
            </button>
          </div>

          <div
            style={glassSurface}
            className="rounded-[32px] p-4 flex flex-col items-center gap-3.5 shadow-2xl"
          >
            {/* Large Album Art matching Video 4 */}
            <div
              className="w-[158px] h-[158px] rounded-[24px] shadow-[0_18px_36px_rgba(0,0,0,0.38)] flex items-end justify-center p-3 border border-white/25"
              style={{
                background: `linear-gradient(145deg, ${track.coverFrom}, ${track.coverTo})`,
              }}
            >
              <AudioSpectrumBars
                playing={state.music.playing}
                count={7}
                heightClass="h-8"
                barWidthClass="w-[4px]"
                colors={['#ffffff', '#fef08a', '#bae6fd', '#ffffff', '#fbcfe8', '#fde68a', '#ffffff']}
              />
            </div>

            {/* Track Info + Live FFT Mini Waveform on right (Video 4 style!) */}
            <div className="w-full flex items-center justify-between gap-2 px-0.5">
              <div className="min-w-0">
                <div className="text-[15.5px] font-bold truncate leading-tight">
                  {track.title}
                </div>
                <div className="text-[12px] text-white/75 truncate">{track.artist}</div>
              </div>
              <AudioSpectrumBars
                playing={state.music.playing}
                count={5}
                heightClass="h-5"
                barWidthClass="w-[3px]"
                className="shrink-0"
              />
            </div>

            {/* Scrubber Bar with Elapsed / -Remaining */}
            <div className="w-full">
              <input
                type="range"
                min={0}
                max={track.durationSec}
                value={state.music.progressSec}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Progreso de reproducción"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/25 accent-white"
              />
              <div className="flex justify-between text-[10px] text-white/70 tabular-nums mt-1">
                <span>{formatDuration(state.music.progressSec)}</span>
                <span>-{formatDuration(remainingSec)}</span>
              </div>
            </div>

            {/* Big Transport Controls */}
            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Canción anterior"
                className="w-10 h-10 rounded-full hover:bg-white/18 flex items-center justify-center cursor-pointer"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={state.music.playing ? 'Pausar música' : 'Reproducir música'}
                className="w-13 h-13 rounded-full bg-white text-neutral-900 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center shadow-lg cursor-pointer"
              >
                {state.music.playing ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Siguiente canción"
                className="w-10 h-10 rounded-full hover:bg-white/18 flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>
            </div>

            {/* Volume slider synced live with audio engine (Video 4 style!) */}
            <div className="w-full flex items-center gap-2 pt-0.5">
              <Volume1 className="w-3.5 h-3.5 text-white/70 shrink-0" />
              <input
                type="range"
                min={0}
                max={100}
                value={state.volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                aria-label="Volumen del reproductor"
                className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer bg-white/25 accent-white"
              />
              <Volume2 className="w-3.5 h-3.5 text-white/70 shrink-0" />
            </div>

            <button
              type="button"
              onClick={onMinimizeMusicToBar}
              className="h-7 px-3 rounded-full bg-white/14 hover:bg-white/24 text-[10.5px] font-medium flex items-center gap-1 cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Enviar a rayita inferior</span>
            </button>
          </div>
        </div>
      )}

      {/* MAIN PAGE — Iconic 2x2 Connectivity Island + Music + Sliders (Video 1!) */}
      {!state.controlEditMode && subView === 'main' && (
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-3 pr-3 pb-1">
          {/* Top Row: 2x2 Connectivity Island + Music Glass Square */}
          <div className="grid grid-cols-2 gap-3">
            {/* Connectivity Glass Island matching Video 1 exact layout */}
            <div
              style={glassSurface}
              className="rounded-[30px] p-2.5 grid grid-cols-2 gap-2 place-items-center aspect-square"
            >
              {/* Airplane */}
              <button
                type="button"
                data-testid="tile-airplane"
                aria-pressed={state.toggles.airplane}
                aria-label={`Modo avión: ${state.toggles.airplane ? 'Activado' : 'Apagado'}`}
                onClick={() => onToggleTile('airplane')}
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all active:scale-92 cursor-pointer border"
                style={{
                  background: state.toggles.airplane ? '#f59e0b' : 'rgba(255,255,255,0.16)',
                  borderColor: state.toggles.airplane ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.18)',
                }}
              >
                {renderControlIcon('airplane', 'w-5 h-5')}
              </button>

              {/* Hotspot / Quick Share */}
              <button
                type="button"
                data-testid="tile-hotspot"
                aria-pressed={state.toggles.hotspot}
                aria-label={`Zona Wi-Fi: ${state.toggles.hotspot ? 'Activa' : 'Apagada'}`}
                onClick={() => onToggleTile('hotspot')}
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all active:scale-92 cursor-pointer border"
                style={{
                  background: state.toggles.hotspot ? '#22c55e' : 'rgba(255,255,255,0.16)',
                  borderColor: state.toggles.hotspot ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.18)',
                }}
              >
                {renderControlIcon('hotspot', 'w-5 h-5')}
              </button>

              {/* Wi-Fi */}
              <button
                type="button"
                data-testid="tile-wifi"
                aria-pressed={state.toggles.wifi}
                aria-label={`Wi-Fi: ${state.toggles.wifi ? selectedWifi : 'Apagado'}`}
                onClick={() => onToggleTile('wifi')}
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all active:scale-92 cursor-pointer border"
                style={{
                  background: state.toggles.wifi ? '#0ea5e9' : 'rgba(255,255,255,0.16)',
                  borderColor: state.toggles.wifi ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.18)',
                }}
              >
                {renderControlIcon('wifi', 'w-5 h-5')}
              </button>

              {/* Mini 2x2 Cluster — tapping EXPANDS Connectivity Folder (Video 1!) */}
              <button
                type="button"
                data-testid="open-connectivity-folder"
                onClick={() => setSubView('connectivity')}
                aria-label="Abrir carpeta de conectividad (Datos 5G, Bluetooth, GPS, NFC)"
                title="Abrir conectividad completa"
                className="w-[52px] h-[52px] rounded-full p-2 grid grid-cols-2 gap-1 place-items-center bg-white/14 hover:bg-white/24 border border-white/20 transition-all active:scale-92 cursor-pointer"
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                    state.toggles.mobileData ? 'bg-emerald-500' : 'bg-white/25'
                  }`}
                >
                  {renderControlIcon('mobileData', 'w-2 h-2')}
                </span>
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                    state.toggles.bluetooth ? 'bg-blue-500' : 'bg-white/25'
                  }`}
                >
                  {renderControlIcon('bluetooth', 'w-2 h-2')}
                </span>
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                    state.toggles.location ? 'bg-sky-400' : 'bg-white/25'
                  }`}
                >
                  {renderControlIcon('location', 'w-2 h-2')}
                </span>
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                    state.toggles.nfc ? 'bg-amber-400' : 'bg-white/25'
                  }`}
                >
                  {renderControlIcon('nfc', 'w-2 h-2')}
                </span>
              </button>
            </div>

            {/* Sculptural Music Glass Card (tap opens full player, swipe down docks to rayita!) */}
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
              className="rounded-[30px] p-3 flex flex-col justify-between aspect-square select-none touch-none cursor-pointer"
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
                  className="h-6 px-1.5 rounded-full bg-white/16 hover:bg-white/28 text-[9.5px] flex items-center cursor-pointer transition-colors"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              <div className="min-w-0">
                <div className="text-[12px] font-bold leading-tight truncate text-white drop-shadow-sm">
                  {track.title}
                </div>
                <div className="text-[10px] text-white/75 truncate">{track.artist}</div>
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
                  className="w-8.5 h-8.5 rounded-full bg-white text-neutral-900 hover:bg-white/90 flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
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

          {/* Middle Row: 2 circles + Enfoque / BT capsule on left; 2 tall glass sliders on right */}
          <div className="grid grid-cols-4 gap-2.5 items-stretch">
            <div className="col-span-2 flex flex-col gap-2.5 justify-between">
              <div className="grid grid-cols-2 gap-2.5">
                {/* Rotation Lock */}
                <button
                  type="button"
                  data-testid="tile-rotation"
                  aria-pressed={state.toggles.rotation}
                  aria-label={`Rotación: ${state.toggles.rotation ? 'Automática' : 'Bloqueada'}`}
                  onClick={() => onToggleTile('rotation')}
                  className="aspect-square rounded-full flex items-center justify-center transition-all active:scale-92 cursor-pointer border"
                  style={{
                    background: state.toggles.rotation ? '#ffffff' : glassSurface.background,
                    borderColor: state.toggles.rotation ? '#ffffff' : 'rgba(255,255,255,0.28)',
                    color: state.toggles.rotation ? '#f43f5e' : '#ffffff',
                    backdropFilter: `blur(${blurPx}px)`,
                  }}
                >
                  {renderControlIcon('rotation', 'w-5 h-5')}
                </button>

                {/* Silent / DND */}
                <button
                  type="button"
                  data-testid="tile-dnd"
                  aria-pressed={state.toggles.dnd}
                  aria-label={`No molestar: ${state.toggles.dnd ? 'Activo' : 'Normal'}`}
                  onClick={() => onToggleTile('dnd')}
                  className="aspect-square rounded-full flex items-center justify-center transition-all active:scale-92 cursor-pointer border"
                  style={{
                    background: state.toggles.dnd ? '#6366f1' : glassSurface.background,
                    borderColor: state.toggles.dnd ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.28)',
                    backdropFilter: `blur(${blurPx}px)`,
                  }}
                >
                  <Bell className="w-5 h-5" />
                </button>
              </div>

              {/* Direct Shizuku 5G Mobile Data wide pill */}
              <button
                type="button"
                data-testid="tile-mobileData"
                aria-pressed={state.toggles.mobileData}
                aria-label={`Datos móviles: ${state.toggles.mobileData ? '5G Activo' : 'Desactivado'}`}
                onClick={() => onToggleTile('mobileData')}
                className="h-[58px] rounded-[29px] px-3 flex items-center gap-2.5 text-left transition-all active:scale-[0.97] cursor-pointer border"
                style={{
                  background: state.toggles.mobileData ? '#10b981' : glassSurface.background,
                  borderColor: state.toggles.mobileData ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.28)',
                  backdropFilter: `blur(${blurPx}px)`,
                }}
              >
                <span className="w-8.5 h-8.5 rounded-full bg-white/22 flex items-center justify-center shrink-0">
                  {renderControlIcon('mobileData', 'w-4 h-4')}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold leading-tight truncate">Datos 5G</div>
                  <div className="text-[9.5px] text-white/85 truncate">
                    {state.toggles.mobileData ? 'Activo · Directo' : 'Desactivado'}
                  </div>
                </div>
              </button>
            </div>

            {/* Vertical Glass Sliders (Brightness + Volume) matching Video 1 */}
            <VerticalGlassSlider
              value={state.brightness}
              min={25}
              max={100}
              label="Brillo de pantalla"
              icon={<Sun className="w-4.5 h-4.5" />}
              onChange={onChangeBrightness}
              blurPx={blurPx}
            />
            <VerticalGlassSlider
              value={state.volume}
              min={0}
              max={100}
              label="Volumen multimedia"
              icon={
                state.volume === 0 ? (
                  <VolumeX className="w-4.5 h-4.5" />
                ) : (
                  <Volume2 className="w-4.5 h-4.5" />
                )
              }
              onChange={onChangeVolume}
              blurPx={blurPx}
            />
          </div>

          {/* Bluetooth Devices Pill + Battery Saver Pill (Video 1 middle pills) */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSubView('bt-list')}
              style={{
                background: state.toggles.bluetooth ? 'rgba(59,130,246,0.42)' : glassSurface.background,
                backdropFilter: `blur(${blurPx}px)`,
                border: '1px solid rgba(255,255,255,0.28)',
              }}
              className="h-[52px] rounded-[26px] px-3 flex items-center justify-between gap-2 text-left cursor-pointer active:scale-[0.97] transition-all"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Headphones className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate">
                    {state.toggles.bluetooth ? selectedBt : 'Bluetooth'}
                  </div>
                  <div className="text-[9px] text-white/72 truncate">
                    {state.toggles.bluetooth ? 'Conectado' : 'Apagado'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/70 shrink-0" />
            </button>

            <button
              type="button"
              data-testid="tile-batterySaver"
              aria-pressed={state.toggles.batterySaver}
              onClick={() => onToggleTile('batterySaver')}
              style={{
                background: state.toggles.batterySaver ? '#eab308' : glassSurface.background,
                backdropFilter: `blur(${blurPx}px)`,
                border: '1px solid rgba(255,255,255,0.28)',
              }}
              className="h-[52px] rounded-[26px] px-3 flex items-center gap-2 text-left cursor-pointer active:scale-[0.97] transition-all"
            >
              <span className="w-7.5 h-7.5 rounded-full bg-white/18 flex items-center justify-center shrink-0">
                {renderControlIcon('batterySaver', 'w-4 h-4')}
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold truncate">Ahorro</div>
                <div className="text-[9px] text-white/80 truncate">
                  {state.toggles.batterySaver ? 'Activo' : 'Normal'}
                </div>
              </div>
            </button>
          </div>

          {/* Bottom 4 Circular Quick Buttons matching Video 1 exact bottom row */}
          <div className="grid grid-cols-4 gap-2.5">
            <button
              type="button"
              data-testid="tile-flashlight"
              aria-pressed={state.toggles.flashlight}
              aria-label="Linterna"
              onClick={() => onToggleTile('flashlight')}
              className="aspect-square rounded-full flex items-center justify-center cursor-pointer active:scale-92 transition-all border"
              style={{
                background: state.toggles.flashlight ? '#ffffff' : glassSurface.background,
                color: state.toggles.flashlight ? '#0f172a' : '#ffffff',
                borderColor: 'rgba(255,255,255,0.28)',
                backdropFilter: `blur(${blurPx}px)`,
              }}
            >
              {renderControlIcon('flashlight', 'w-5 h-5')}
            </button>

            <button
              type="button"
              data-testid="tile-darkMode"
              aria-pressed={state.toggles.darkMode}
              aria-label="Modo oscuro"
              onClick={() => onToggleTile('darkMode')}
              className="aspect-square rounded-full flex items-center justify-center cursor-pointer active:scale-92 transition-all border"
              style={{
                background: state.toggles.darkMode ? '#ffffff' : glassSurface.background,
                color: state.toggles.darkMode ? '#0f172a' : '#ffffff',
                borderColor: 'rgba(255,255,255,0.28)',
                backdropFilter: `blur(${blurPx}px)`,
              }}
            >
              {renderControlIcon('darkMode', 'w-5 h-5')}
            </button>

            <button
              type="button"
              onClick={() => setSubView('music-full')}
              aria-label="Abrir reproductor completo"
              className="aspect-square rounded-full flex items-center justify-center cursor-pointer active:scale-92 transition-all border border-white/28"
              style={{
                background: glassSurface.background,
                backdropFilter: `blur(${blurPx}px)`,
              }}
            >
              <Music className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onLockScreen}
              aria-label="Bloquear pantalla"
              className="aspect-square rounded-full flex items-center justify-center cursor-pointer active:scale-92 transition-all border border-white/28"
              style={{
                background: glassSurface.background,
                backdropFilter: `blur(${blurPx}px)`,
              }}
            >
              <Lock className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
