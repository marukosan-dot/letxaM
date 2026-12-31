import React, { useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  Camera,
  Cat,
  ChevronRight,
  CloudSun,
  Fingerprint,
  Flashlight,
  Footprints,
  Hand,
  Heart,
  Layers,
  Lock,
  Pause,
  Play,
  SkipForward,
  SlidersHorizontal,
  Smile,
  Sparkles,
  SunMoon,
  X,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import {
  FaceIdIcon,
  GlassAppearance,
  LauncherState,
  LockClockStyle,
  LockScreenConfig,
  MusicTrack,
  NotificationItem,
  WallpaperId,
} from '../lib/launcherTypes';
import {
  buildSvgMarkup,
  cycleCapsuleContent,
  cycleFaceIdIcon,
  formatSpanishDate,
  formatTimeClock,
} from '../lib/launcherLogic';
import { WALLPAPER_META } from '../lib/launcherData';
import { MusicCard } from './MusicCard';
import { DepthForegroundOverlay } from './Wallpapers';

interface LockScreenProps {
  state: LauncherState;
  now: Date;
  track: MusicTrack;
  unreadNotifications: NotificationItem[];
  resolvedWallpaper: WallpaperId;
  parallaxX: number;
  parallaxY: number;
  onParallaxChange: (x: number, y: number) => void;
  onUpdateLockConfig: (patch: Partial<LockScreenConfig>) => void;
  onUpdateAppearance: (patch: Partial<GlassAppearance>) => void;
  onUnlock: () => void;
  onToggleFlashlight: () => void;
  onOpenCamera: () => void;
  onOpenNotifications: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onMinimizeMusic: () => void;
  onExpandMusic: () => void;
}

const CLOCK_COLORS = [
  { id: 'white', hex: '#ffffff', label: 'Blanco puro' },
  { id: 'ice', hex: '#dbeafe', label: 'Hielo' },
  { id: 'sky', hex: '#7dd3fc', label: 'Celeste' },
  { id: 'amber', hex: '#fde68a', label: 'Ámbar' },
  { id: 'mint', hex: '#a7f3d0', label: 'Menta' },
  { id: 'slate', hex: '#0f172a', label: 'Grafito' },
];

const CLOCK_STYLES: Array<{ id: LockClockStyle; label: string }> = [
  { id: 'tall-solid', label: 'Alta sólida' },
  { id: 'tall-glass', label: 'Alta cristal' },
  { id: 'tall-outline', label: 'Contorno' },
  { id: 'bold', label: 'Moderna' },
];

const FACE_ICON_OPTIONS: Array<{ id: FaceIdIcon; label: string }> = [
  { id: 'lock', label: 'Candado' },
  { id: 'smile', label: 'Sonrisa' },
  { id: 'cool', label: 'Estrella' },
  { id: 'cat', label: 'Gato' },
  { id: 'heart', label: 'Corazón' },
  { id: 'wave', label: 'Saludo' },
];

function renderFaceIcon(id: FaceIdIcon, className = 'w-4 h-4') {
  switch (id) {
    case 'smile':
      return <Smile className={className} />;
    case 'cool':
      return <Sparkles className={className} />;
    case 'cat':
      return <Cat className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'wave':
      return <Hand className={className} />;
    default:
      return <Lock className={className} />;
  }
}

function getAppAvatarColor(app: string): string {
  const low = app.toLowerCase();
  if (low.includes('mensaje')) return '#22c55e';
  if (low.includes('shizuku') || low.includes('sistema')) return '#6366f1';
  if (low.includes('bater')) return '#10b981';
  return '#0ea5e9';
}

export const LockScreen: React.FC<LockScreenProps> = ({
  state,
  now,
  track,
  unreadNotifications,
  resolvedWallpaper,
  parallaxX,
  parallaxY,
  onParallaxChange,
  onUpdateLockConfig,
  onUpdateAppearance,
  onUnlock,
  onToggleFlashlight,
  onOpenCamera,
  onOpenNotifications,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onMinimizeMusic,
  onExpandMusic,
}) => {
  const startY = useRef<number | null>(null);
  const [pullY, setPullY] = useState(0);
  const [editing, setEditing] = useState(false);
  const [musicDrawerOpen, setMusicDrawerOpen] = useState(false);

  const cfg = state.lockConfig;
  const dateLabel = formatSpanishDate(now);
  const timeText = formatTimeClock(now, state.appearance.showClockSeconds);
  const [rawHoursStr, minsStr] = timeText.split(':');
  const hoursStr = rawHoursStr.padStart(2, '0');
  const dayNum = now.getDate();
  const weekdayShort = dateLabel.split(',')[0];
  const monthName = dateLabel.split(' de ')[1] ?? '';

  const sanitizedBanner = useMemo(() => {
    if (!state.svgBannerApplied) return '';
    return DOMPurify.sanitize(buildSvgMarkup(state.svgLayers), { USE_PROFILES: { svg: true } });
  }, [state.svgBannerApplied, state.svgLayers]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (editing || cfg.aodPreview) return;
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) return;
    startY.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cfg.parallax3D && !editing && !cfg.aodPreview) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      onParallaxChange(nx * 10, ny * 8);
    }
    if (startY.current === null) return;
    const dy = e.clientY - startY.current;
    if (dy < 0) setPullY(Math.max(-90, dy));
  };

  const handlePointerUp = () => {
    if (startY.current === null) return;
    const shouldUnlock = pullY <= -48;
    startY.current = null;
    setPullY(0);
    if (shouldUnlock) onUnlock();
  };

  const handlePointerLeave = () => {
    startY.current = null;
    setPullY(0);
    onParallaxChange(0, 0);
  };

  const glassStyle: React.CSSProperties = {
    background: `rgba(255,255,255,${Math.max(0.16, Math.min(0.32, state.appearance.glassOpacity / 125)).toFixed(2)})`,
    backdropFilter: `blur(${Math.max(12, state.appearance.glassBlur)}px) saturate(165%)`,
    WebkitBackdropFilter: `blur(${Math.max(12, state.appearance.glassBlur)}px) saturate(165%)`,
    border: '1px solid rgba(255,255,255,0.34)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.32), 0 8px 24px -10px rgba(0,0,0,0.42)',
  };

  const darkNotifGlass: React.CSSProperties = {
    background: 'rgba(15, 23, 42, 0.34)',
    backdropFilter: `blur(${Math.max(14, state.appearance.glassBlur)}px) saturate(155%)`,
    WebkitBackdropFilter: `blur(${Math.max(14, state.appearance.glassBlur)}px) saturate(155%)`,
    border: '1px solid rgba(255,255,255,0.24)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 10px 26px -12px rgba(0,0,0,0.52)',
  };

  // Tall condensed clock style computation
  const isTall = cfg.clockStyle !== 'bold';
  const baseFontPx = state.appearance.showClockSeconds ? 80 : isTall ? 168 : 96;
  const computedClockSize = Math.round(baseFontPx * cfg.clockScale);

  const clockStyleObj: React.CSSProperties = {
    fontSize: `${computedClockSize}px`,
    lineHeight: isTall ? 0.82 : 0.92,
    letterSpacing: isTall ? '-0.02em' : '-0.04em',
    opacity: cfg.clockOpacity,
    transform: `translate(${parallaxX * -0.25}px, ${parallaxY * -0.2}px)`,
    transition: parallaxX === 0 && parallaxY === 0 ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
  };

  if (cfg.clockStyle === 'tall-outline') {
    clockStyleObj.color = 'transparent';
    clockStyleObj.WebkitTextStroke = `2.5px ${cfg.clockColor}`;
    clockStyleObj.filter = 'drop-shadow(0 8px 22px rgba(0,0,0,0.24))';
  } else if (cfg.clockStyle === 'tall-glass') {
    clockStyleObj.backgroundImage = `linear-gradient(180deg, ${cfg.clockColor} 12%, rgba(255,255,255,0.42) 62%, rgba(255,255,255,0.88) 100%)`;
    clockStyleObj.WebkitBackgroundClip = 'text';
    clockStyleObj.WebkitTextFillColor = 'transparent';
    clockStyleObj.filter = 'drop-shadow(0 10px 26px rgba(0,0,0,0.28))';
  } else {
    clockStyleObj.color = cfg.clockColor;
    clockStyleObj.textShadow = '0 10px 30px rgba(15, 23, 42, 0.28)';
  }

  const extraNotifCount = Math.max(0, unreadNotifications.length - 1);
  const hasDepthOverlay =
    state.appearance.depthEffect &&
    (resolvedWallpaper === 'alpine-peak' ||
      resolvedWallpaper === 'ocean-sail' ||
      resolvedWallpaper === 'sunset-lantern');

  const activeWidgetCount =
    (cfg.showWeatherWidget ? 1 : 0) +
    (cfg.showBatteryWidget ? 1 : 0) +
    (cfg.showStepsWidget ? 1 : 0);

  return (
    <div
      data-testid="lock-screen"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      className="relative flex-1 flex flex-col justify-between px-3.5 pt-1 pb-2 overflow-hidden select-none"
      style={{
        transform: `translateY(${pullY * 0.42}px)`,
        transition: startY.current === null ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
      }}
    >
      {/* Subtle lower readability scrim so frosted notifications pop cleanly */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[56%] pointer-events-none z-[12]"
        style={{
          background:
            'linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.26) 44%, rgba(2,6,23,0.62) 100%)',
        }}
      />

      {/* 3D Depth foreground cutout renders IN FRONT of the giant tall clock */}
      {hasDepthOverlay && (
        <DepthForegroundOverlay
          wallpaper={resolvedWallpaper}
          parallaxX={cfg.parallax3D ? parallaxX : 0}
          parallaxY={cfg.parallax3D ? parallaxY : 0}
        />
      )}

      {/* TOP AREA: Face ID / Lock badge + Edit pill + Giant Tall Condensed Clock */}
      <div className="relative z-0 flex flex-col items-center text-white text-center">
        {/* Top micro toolbar: Face ID Icon (center) + Customize button (right) */}
        <div className="relative z-30 w-full flex items-center justify-between px-1 mb-0.5">
          <button
            type="button"
            onClick={() => onUpdateLockConfig({ aodPreview: true })}
            aria-label="Previsualizar pantalla siempre activa (AOD)"
            title="Vista AOD"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-white/95 transition-colors cursor-pointer"
            style={{ backdropFilter: 'blur(10px)' }}
          >
            <SunMoon className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            data-testid="lock-faceid-btn"
            onClick={() => onUpdateLockConfig({ faceIdIcon: cycleFaceIdIcon(cfg.faceIdIcon) })}
            aria-label="Cambiar icono de bloqueo Face ID"
            title="Pulsa para cambiar icono"
            className="h-7 px-2.5 rounded-full bg-white/14 hover:bg-white/24 border border-white/22 flex items-center gap-1 text-white transition-colors cursor-pointer"
            style={{ backdropFilter: 'blur(10px)' }}
          >
            {renderFaceIcon(cfg.faceIdIcon, 'w-3.5 h-3.5')}
            <span className="text-[9.5px] font-medium opacity-85 hidden sm:inline">Face ID</span>
          </button>

          <button
            type="button"
            data-testid="lock-personalizar-btn"
            onClick={() => setEditing(true)}
            aria-label="Personalizar pantalla de bloqueo"
            title="Personalizar bloqueo"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center text-white/95 transition-colors cursor-pointer"
            style={{ backdropFilter: 'blur(10px)' }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Date caption above the tall clock */}
        <p className="relative z-0 text-[11.5px] font-semibold tracking-wide text-white/92 drop-shadow-sm">
          {dateLabel}
        </p>

        {/* GIANT ULTRA-TALL CONDENSED CLOCK (sits cleanly behind alpine peak / sailboat / lantern) */}
        <div
          className={`${isTall ? 'font-clock font-bold' : 'font-display font-bold'} tabular-nums select-none whitespace-nowrap -mt-0.5`}
          style={clockStyleObj}
          aria-label={`Hora actual ${hoursStr}:${minsStr}`}
        >
          {state.appearance.showClockSeconds ? (
            timeText
          ) : (
            <span className="inline-flex items-center">
              <span>{hoursStr}</span>
              <span
                className="inline-block mx-[0.015em] opacity-80"
                style={{ fontSize: isTall ? '0.62em' : '0.86em', transform: 'translateY(-0.04em)' }}
              >
                :
              </span>
              <span>{minsStr}</span>
            </span>
          )}
        </div>
      </div>

      {/* LOWER INTERACTIVE STACK (floating cleanly over lower dark mountain/ocean base) */}
      <div className="relative z-20 flex flex-col gap-2 mt-auto pt-4">
        {/* Video 3 inspired Floating Mini Widgets Row */}
        {activeWidgetCount > 0 && (
          <div className="grid grid-cols-3 gap-1.5 items-stretch px-0.5">
            {cfg.showWeatherWidget ? (
              <div
                style={glassStyle}
                className="rounded-[18px] px-2 py-2 flex flex-col items-center justify-center text-white text-center"
              >
                <CloudSun className="w-4 h-4 text-amber-200 mb-0.5" />
                <div className="text-[12px] font-bold tabular-nums leading-none">21°</div>
                <div className="text-[8.5px] text-white/75 mt-0.5 leading-none">Despejado</div>
              </div>
            ) : (
              <div />
            )}

            <div
              style={glassStyle}
              className="rounded-[18px] px-2 py-1.5 flex flex-col items-center justify-center text-white text-center"
            >
              <div className="text-[9.5px] font-semibold leading-tight">{weekdayShort}</div>
              <div className="text-[15px] font-bold tabular-nums leading-none my-0.5">{dayNum}</div>
              <div className="text-[8.5px] text-white/75 capitalize leading-none">{monthName}</div>
            </div>

            {cfg.showBatteryWidget ? (
              <div
                style={glassStyle}
                className="rounded-[18px] px-2 py-2 flex flex-col items-center justify-center text-white text-center"
              >
                <BatteryCharging className="w-4 h-4 text-emerald-300 mb-0.5" />
                <div className="text-[12px] font-bold tabular-nums leading-none">89%</div>
                <div className="text-[8.5px] text-white/75 mt-0.5 leading-none">
                  {cfg.showStepsWidget ? '5.4k pasos' : 'Batería'}
                </div>
              </div>
            ) : cfg.showStepsWidget ? (
              <div
                style={glassStyle}
                className="rounded-[18px] px-2 py-2 flex flex-col items-center justify-center text-white text-center"
              >
                <Footprints className="w-4 h-4 text-sky-200 mb-0.5" />
                <div className="text-[12px] font-bold tabular-nums leading-none">5.4k</div>
                <div className="text-[8.5px] text-white/75 mt-0.5 leading-none">Pasos</div>
              </div>
            ) : (
              <div />
            )}
          </div>
        )}

        {/* Optional user-applied SVG Banner */}
        {state.svgBannerApplied && sanitizedBanner && (
          <div
            className="w-full rounded-[18px] overflow-hidden border border-white/25 h-[72px] shadow-md [&>svg]:block [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: sanitizedBanner }}
          />
        )}

        {/* Stacked Frosted Glass Notifications (matching Video 3) */}
        {unreadNotifications.length > 0 && (
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-full text-left cursor-pointer group"
            aria-label={`Ver ${unreadNotifications.length} notificaciones`}
          >
            {/* Subtle stacked card edge beneath */}
            {extraNotifCount > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-2.5 -bottom-1.5 h-5 rounded-[16px] border border-white/18 bg-slate-900/28"
                style={{ backdropFilter: 'blur(10px)' }}
              />
            )}
            <div
              style={darkNotifGlass}
              className="relative rounded-[18px] px-2.5 py-2 text-white flex items-center gap-2.5 group-hover:bg-slate-900/46 transition-colors"
            >
              <span
                className="w-7 h-7 rounded-[10px] flex items-center justify-center shrink-0 text-white text-[11px] font-bold shadow-sm"
                style={{ backgroundColor: getAppAvatarColor(unreadNotifications[0].app) }}
              >
                {unreadNotifications[0].app.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold truncate">
                    {unreadNotifications[0].title}
                  </span>
                  <span className="text-[9px] text-white/70 shrink-0 tabular-nums">
                    {unreadNotifications[0].time}
                  </span>
                </div>
                <p className="text-[10px] text-white/82 truncate leading-tight">
                  {unreadNotifications[0].body}
                </p>
              </div>
              {extraNotifCount > 0 && (
                <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-white/18 text-[9px] font-semibold text-white/95">
                  +{extraNotifCount}
                </span>
              )}
            </div>
          </button>
        )}

        {/* Optional Expanded Music Card (opened when user expands from Super Cápsula so the alpine peak stays unobstructed by default) */}
        {musicDrawerOpen && !editing && (
          <MusicCard
            track={track}
            playing={state.music.playing}
            progressSec={state.music.progressSec}
            glassBlur={state.appearance.glassBlur}
            glassOpacity={state.appearance.glassOpacity}
            accentColor={state.appearance.accentColor}
            compact
            onTogglePlay={onTogglePlay}
            onNext={onNext}
            onPrev={onPrev}
            onSeek={onSeek}
            onMinimizeToBar={() => {
              setMusicDrawerOpen(false);
              onMinimizeMusic();
            }}
          />
        )}

        {/* Fingerprint Unlock Ring (Video 2 & Video 3) */}
        {cfg.showFingerprintRing && (
          <div className="flex flex-col items-center pt-0.5">
            <button
              type="button"
              data-testid="lock-fingerprint-btn"
              onClick={onUnlock}
              aria-label="Desbloquear con huella"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white border border-white/45 bg-white/12 hover:bg-white/24 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-[0_0_24px_rgba(255,255,255,0.22)]"
              style={{ backdropFilter: 'blur(12px)' }}
            >
              <Fingerprint className="w-5.5 h-5.5" strokeWidth={1.6} />
            </button>
            <span className="text-[9.5px] font-medium text-white/75 tracking-wide mt-0.5">
              Desliza o pulsa la huella
            </span>
          </div>
        )}

        {/* Bottom Row: Flashlight + Super Cápsula (Video 2) + Camera */}
        <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
          <button
            type="button"
            onClick={onToggleFlashlight}
            aria-label={state.toggles.flashlight ? 'Apagar linterna' : 'Encender linterna'}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              state.toggles.flashlight
                ? 'bg-amber-200 text-neutral-900 shadow-lg'
                : 'bg-white/16 text-white border border-white/30 hover:bg-white/26'
            }`}
            style={{ backdropFilter: 'blur(14px)' }}
          >
            <Flashlight className="w-4 h-4" />
          </button>

          {/* Super Cápsula inferior (tap cycles music / battery / weather / notifications) */}
          <div
            data-testid="lock-super-capsule"
            style={darkNotifGlass}
            className="flex-1 h-10 rounded-full px-2.5 flex items-center justify-between gap-1.5 text-white min-w-0"
          >
            <button
              type="button"
              onClick={() =>
                onUpdateLockConfig({ capsuleContent: cycleCapsuleContent(cfg.capsuleContent) })
              }
              className="flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer"
              aria-label="Cambiar información de la super cápsula"
              title="Pulsa para alternar entre música, batería, clima y avisos"
            >
              {cfg.capsuleContent === 'music' && (
                <>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setMusicDrawerOpen((o) => !o);
                    }}
                    title="Abrir / cerrar tarjeta de música"
                    className="w-5.5 h-5.5 rounded-full shrink-0 border border-white/30 hover:scale-110 transition-transform"
                    style={{
                      background: `linear-gradient(135deg, ${track.coverFrom}, ${track.coverTo})`,
                    }}
                  />
                  <span className="text-[10.5px] font-semibold truncate">{track.title}</span>
                </>
              )}
              {cfg.capsuleContent === 'battery' && (
                <>
                  <BatteryCharging className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span className="text-[10.5px] font-semibold truncate tabular-nums">
                    Batería 89% · Carga lista
                  </span>
                </>
              )}
              {cfg.capsuleContent === 'weather' && (
                <>
                  <CloudSun className="w-4 h-4 text-amber-200 shrink-0" />
                  <span className="text-[10.5px] font-semibold truncate tabular-nums">
                    21° Despejado · Máx 25°
                  </span>
                </>
              )}
              {cfg.capsuleContent === 'notifications' && (
                <>
                  <Bell className="w-4 h-4 text-sky-200 shrink-0" />
                  <span className="text-[10.5px] font-semibold truncate">
                    {unreadNotifications.length > 0
                      ? `${unreadNotifications.length} avisos nuevos`
                      : 'Sin avisos pendientes'}
                  </span>
                </>
              )}
            </button>

            {cfg.capsuleContent === 'music' ? (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePlay();
                  }}
                  aria-label={state.music.playing ? 'Pausar' : 'Reproducir'}
                  className="w-6 h-6 rounded-full bg-white/18 hover:bg-white/30 flex items-center justify-center cursor-pointer"
                >
                  {state.music.playing ? (
                    <Pause className="w-3 h-3 fill-white" />
                  ) : (
                    <Play className="w-3 h-3 fill-white ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNext();
                  }}
                  aria-label="Siguiente pista"
                  className="w-6 h-6 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <SkipForward className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  cfg.capsuleContent === 'notifications' ? onOpenNotifications() : onExpandMusic()
                }
                aria-label="Abrir detalle"
                className="w-6 h-6 rounded-full hover:bg-white/20 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCamera}
            aria-label="Abrir cámara rápida"
            className="w-10 h-10 rounded-full bg-white/16 hover:bg-white/26 text-white border border-white/30 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            style={{ backdropFilter: 'blur(14px)' }}
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* INLINE LOCK SCREEN PERSONALIZATION SHEET (matching Video 1 & 2 editor) */}
      {editing && (
        <div
          data-testid="lock-editor-sheet"
          className="absolute inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-slate-950/88 border-t border-white/22 px-4 pt-3.5 pb-5 text-white flex flex-col gap-3 max-h-[72%] overflow-y-auto animate-slide-up-soft"
          style={{ backdropFilter: 'blur(26px) saturate(160%)' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[13.5px] font-bold">Personalizar bloqueo</h3>
              <p className="text-[10.5px] text-white/60">Reloj, profundidad 3D, widgets y AOD</p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(false)}
              aria-label="Cerrar editor de bloqueo"
              className="w-7 h-7 rounded-full bg-white/14 hover:bg-white/24 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Lock Wallpaper Quick Switcher */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10.5px] font-semibold text-white/70">Fondo de bloqueo</span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                ...WALLPAPER_META.slice(0, 5),
                {
                  id: 'match-home' as const,
                  name: 'Igual inicio',
                  swatch: 'linear-gradient(135deg,#64748b,#cbd5e1)',
                },
              ].map((wp) => {
                const active = cfg.wallpaper === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onUpdateLockConfig({ wallpaper: wp.id })}
                    className={`shrink-0 px-2 py-1.5 rounded-xl border text-[10px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? 'border-white bg-white/20 text-white'
                        : 'border-white/18 bg-white/8 text-white/75 hover:bg-white/14'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/30"
                      style={{ background: wp.swatch }}
                    />
                    <span className="whitespace-nowrap">{wp.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clock Styles */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[10.5px] font-semibold text-white/70">Estilo de reloj</span>
            <div className="grid grid-cols-4 gap-1.5">
              {CLOCK_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onUpdateLockConfig({ clockStyle: st.id })}
                  className={`py-1.5 rounded-xl text-[10px] font-semibold border transition-colors cursor-pointer ${
                    cfg.clockStyle === st.id
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-white/10 text-white/85 border-white/16 hover:bg-white/18'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Height / Opacity Sliders */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-[10px] text-white/80">
              <div className="flex justify-between">
                <span>Tamaño reloj</span>
                <span className="tabular-nums">{Math.round(cfg.clockScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.2}
                step={0.05}
                value={cfg.clockScale}
                onChange={(e) => onUpdateLockConfig({ clockScale: Number(e.target.value) })}
                className="accent-sky-300 cursor-pointer"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] text-white/80">
              <div className="flex justify-between">
                <span>Opacidad</span>
                <span className="tabular-nums">{Math.round(cfg.clockOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.45}
                max={1}
                step={0.05}
                value={cfg.clockOpacity}
                onChange={(e) => onUpdateLockConfig({ clockOpacity: Number(e.target.value) })}
                className="accent-sky-300 cursor-pointer"
              />
            </label>
          </div>

          {/* Clock Color Swatches */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-white/70">Color</span>
            <div className="flex items-center gap-2">
              {CLOCK_COLORS.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => onUpdateLockConfig({ clockColor: sw.hex })}
                  aria-label={sw.label}
                  className={`w-6 h-6 rounded-full cursor-pointer border transition-transform ${
                    cfg.clockColor === sw.hex
                      ? 'border-white ring-2 ring-sky-300 scale-110'
                      : 'border-white/30'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
            </div>
          </div>

          {/* Face ID Icon Picker */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-white/70">Icono Face ID</span>
            <div className="flex items-center gap-1.5">
              {FACE_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateLockConfig({ faceIdIcon: opt.id })}
                  aria-label={opt.label}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center border cursor-pointer ${
                    cfg.faceIdIcon === opt.id
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-white/10 text-white/80 border-white/16'
                  }`}
                >
                  {renderFaceIcon(opt.id, 'w-3.5 h-3.5')}
                </button>
              ))}
            </div>
          </div>

          {/* Feature Toggles Grid */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateAppearance({ depthEffect: !state.appearance.depthEffect })}
              className={`h-8 px-2.5 rounded-xl text-[10.5px] font-medium flex items-center justify-between border cursor-pointer ${
                state.appearance.depthEffect
                  ? 'bg-sky-500/28 border-sky-300/60 text-white'
                  : 'bg-white/8 border-white/14 text-white/70'
              }`}
            >
              <span className="flex items-center gap-1">
                <Layers className="w-3 h-3" />
                Profundidad
              </span>
              <span>{state.appearance.depthEffect ? 'Sí' : 'No'}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateLockConfig({ parallax3D: !cfg.parallax3D })}
              className={`h-8 px-2.5 rounded-xl text-[10.5px] font-medium flex items-center justify-between border cursor-pointer ${
                cfg.parallax3D
                  ? 'bg-sky-500/28 border-sky-300/60 text-white'
                  : 'bg-white/8 border-white/14 text-white/70'
              }`}
            >
              <span>Parallax 3D</span>
              <span>{cfg.parallax3D ? 'Sí' : 'No'}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateLockConfig({ showWeatherWidget: !cfg.showWeatherWidget })}
              className={`h-8 px-2.5 rounded-xl text-[10.5px] font-medium flex items-center justify-between border cursor-pointer ${
                cfg.showWeatherWidget
                  ? 'bg-white/20 border-white/35 text-white'
                  : 'bg-white/8 border-white/14 text-white/70'
              }`}
            >
              <span>Widgets</span>
              <span>{cfg.showWeatherWidget ? 'Sí' : 'No'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateLockConfig({ showFingerprintRing: !cfg.showFingerprintRing })
              }
              className={`h-8 px-2.5 rounded-xl text-[10.5px] font-medium flex items-center justify-between border cursor-pointer ${
                cfg.showFingerprintRing
                  ? 'bg-white/20 border-white/35 text-white'
                  : 'bg-white/8 border-white/14 text-white/70'
              }`}
            >
              <span>Huella</span>
              <span>{cfg.showFingerprintRing ? 'Sí' : 'No'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
