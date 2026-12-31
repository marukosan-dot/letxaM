import React, { useRef, useState } from 'react';
import {
  Battery,
  BatteryCharging,
  CloudSun,
  Fingerprint,
  Signal,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  AppItem,
  ControlTileId,
  GlassAppearance,
  LauncherState,
  LockScreenConfig,
  MusicTrack,
  ShadePanel,
} from '../lib/launcherTypes';
import { formatSpanishDate, formatTimeClock } from '../lib/launcherLogic';
import { WallpaperCanvas } from './Wallpapers';
import { DynamicIsland } from './DynamicIsland';
import { MusicBottomBar } from './MusicBottomBar';
import { LockScreen } from './LockScreen';
import { HomeScreen } from './HomeScreen';
import { NotificationCenter } from './NotificationCenter';
import { ControlCenter } from './ControlCenter';
import { ControlCenterWide } from '../variants/control-center-anterior/ControlCenterWide';

interface PhoneFrameProps {
  state: LauncherState;
  now: Date;
  track: MusicTrack;
  showIslandFeedback: boolean;
  localTrackActive: boolean;
  onSetPanel: (panel: ShadePanel) => void;
  onChangeScreen: (screen: LauncherState['screen']) => void;
  onOpenApp: (app: AppItem) => void;
  onCloseAppNotice: () => void;
  onSearchChange: (q: string) => void;
  onOpenFolder: (folderId: string | null) => void;
  onToggleTile: (tileId: ControlTileId) => void;
  onToggleControlEdit: () => void;
  onMoveTile: (tileId: ControlTileId, dir: 'up' | 'down') => void;
  onToggleTileVisibility: (tileId: ControlTileId) => void;
  onToggleTileSize: (tileId: ControlTileId) => void;
  onChangeBrightness: (v: number) => void;
  onChangeVolume: (v: number) => void;
  onDismissRedirectNotice: () => void;
  onEnableShizukuNow: () => void;
  onChangeNotificationFilter: (f: LauncherState['notificationFilter']) => void;
  onDismissNotification: (id: string) => void;
  onReplyNotification: (id: string, text: string) => void;
  onClearNotifications: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeekTrack: (sec: number) => void;
  onLoadLocalAudio: (file: File) => void;
  onChangeMusicDock: (mode: LauncherState['music']['dockMode']) => void;
  onUpdateLockConfig: (patch: Partial<LockScreenConfig>) => void;
  onUpdateAppearance: (patch: Partial<GlassAppearance>) => void;
  onOpenLayersStudio: () => void;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  state,
  now,
  track,
  showIslandFeedback,
  localTrackActive,
  onSetPanel,
  onChangeScreen,
  onOpenApp,
  onCloseAppNotice,
  onSearchChange,
  onOpenFolder,
  onToggleTile,
  onToggleControlEdit,
  onMoveTile,
  onToggleTileVisibility,
  onToggleTileSize,
  onChangeBrightness,
  onChangeVolume,
  onDismissRedirectNotice,
  onEnableShizukuNow,
  onChangeNotificationFilter,
  onDismissNotification,
  onReplyNotification,
  onClearNotifications,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSeekTrack,
  onLoadLocalAudio,
  onChangeMusicDock,
  onUpdateLockConfig,
  onUpdateAppearance,
  onOpenLayersStudio,
}) => {
  const pullStart = useRef<{ x: number; y: number; side: 'left' | 'right' } | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const unreadNotifications = state.notifications.filter((n) => !n.read);
  const isLockScreen = state.screen === 'lock';
  const isAod = isLockScreen && state.lockConfig.aodPreview;
  const resolvedWallpaper =
    isLockScreen && state.lockConfig.wallpaper !== 'match-home'
      ? state.lockConfig.wallpaper
      : state.appearance.wallpaper;
  const activeParallaxX = isLockScreen && state.lockConfig.parallax3D && !isAod ? parallax.x : 0;
  const activeParallaxY = isLockScreen && state.lockConfig.parallax3D && !isAod ? parallax.y : 0;

  const handleStatusPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    pullStart.current = {
      x: e.clientX,
      y: e.clientY,
      side: relX < rect.width / 2 ? 'left' : 'right',
    };
  };

  const handleStatusPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pullStart.current) return;
    const dy = e.clientY - pullStart.current.y;
    const side = pullStart.current.side;
    pullStart.current = null;
    if (dy > 20) {
      onSetPanel(side === 'left' ? 'notifications' : 'control');
    }
  };

  const brightnessFilter = `brightness(${Math.max(0.42, state.brightness / 100).toFixed(2)})`;

  return (
    <div className="relative flex flex-col items-center">
      {/* Device Hardware Outer Frame */}
      <div
        className="relative w-full max-w-[356px] sm:w-[356px] h-[720px] rounded-[50px] p-[11px] bg-[#16181f] shadow-[0_30px_80px_-20px_rgba(15,23,42,0.52)] ring-1 ring-white/15"
        style={{ flexShrink: 0 }}
      >
        {/* Subtle side buttons */}
        <span className="hidden sm:block absolute -left-[3px] top-[140px] w-[3px] h-9 rounded-l bg-[#2d303a]" aria-hidden="true" />
        <span className="hidden sm:block absolute -left-[3px] top-[192px] w-[3px] h-14 rounded-l bg-[#2d303a]" aria-hidden="true" />
        <span className="hidden sm:block absolute -right-[3px] top-[168px] w-[3px] h-16 rounded-r bg-[#2d303a]" aria-hidden="true" />

        {/* Inner Live Screen */}
        <div
          className="relative w-full h-full rounded-[40px] overflow-hidden flex flex-col bg-neutral-900"
          style={{ filter: brightnessFilter, transition: 'filter 140ms ease' }}
        >
          {/* Wallpaper Layer */}
          <WallpaperCanvas
            wallpaper={resolvedWallpaper}
            customUrl={state.appearance.customWallpaperUrl}
            darkOverlay={state.appearance.theme === 'dark'}
            showDepthSubject={isLockScreen && state.appearance.depthEffect}
            parallaxX={activeParallaxX}
            parallaxY={activeParallaxY}
          />

          {/* Top Status Bar — Left zone = Notifications, Right zone = Control Center */}
          <div
            onPointerDown={handleStatusPointerDown}
            onPointerUp={handleStatusPointerUp}
            className={`relative z-40 h-[46px] px-4 pt-1 flex items-center justify-between text-white shrink-0 select-none transition-opacity duration-200 ${
              isAod ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            {/* LEFT trigger: Time & Notifications */}
            <button
              type="button"
              data-testid="open-notifications-btn"
              onClick={() =>
                onSetPanel(state.activePanel === 'notifications' ? 'none' : 'notifications')
              }
              title="Desliza o pulsa para abrir Notificaciones (izquierda)"
              aria-label="Abrir centro de notificaciones (lado izquierdo)"
              className="flex items-center gap-1.5 text-[12px] font-semibold tabular-nums py-1.5 px-2 -ml-2 rounded-full hover:bg-white/14 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{formatTimeClock(now, false)}</span>
              {unreadNotifications.length > 0 && (
                <span className="min-w-[15px] h-[15px] px-1 rounded-full bg-white/90 text-neutral-900 text-[9px] font-bold flex items-center justify-center">
                  {unreadNotifications.length}
                </span>
              )}
            </button>

            {/* CENTER: Dynamic Island */}
            <DynamicIsland
              track={track}
              playing={state.music.playing}
              lastLog={state.shizukuLogs[0] ?? null}
              showFeedback={showIslandFeedback}
              onExpandMusic={() => {
                onChangeMusicDock('expanded');
                onSetPanel('control');
              }}
            />

            {/* RIGHT trigger: Network (reflects live Shizuku toggles!) + Battery -> Control Center */}
            <button
              type="button"
              data-testid="open-control-btn"
              onClick={() =>
                onSetPanel(state.activePanel === 'control' ? 'none' : 'control')
              }
              title="Desliza o pulsa para abrir Centro de Control (derecha)"
              aria-label="Abrir centro de control (lado derecho)"
              className="flex items-center gap-1 py-1.5 px-2 -mr-2 rounded-full hover:bg-white/14 transition-colors cursor-pointer whitespace-nowrap"
            >
              {state.toggles.mobileData && !state.toggles.airplane ? (
                <span className="flex items-center gap-0.5 text-[9.5px] font-bold">
                  <Signal className="w-3.5 h-3.5" />
                  <span>5G</span>
                </span>
              ) : (
                <span className="text-[9.5px] font-medium opacity-60">
                  {state.toggles.airplane ? 'Avión' : 'Sin'}
                </span>
              )}
              {state.toggles.wifi && !state.toggles.airplane ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3 h-3 opacity-55" />
              )}
              <Battery className="w-4 h-4 fill-emerald-400 text-emerald-400" />
            </button>
          </div>

          {/* Active Screen Content */}
          {state.screen === 'lock' ? (
            <LockScreen
              state={state}
              now={now}
              track={track}
              unreadNotifications={unreadNotifications}
              resolvedWallpaper={resolvedWallpaper}
              parallaxX={activeParallaxX}
              parallaxY={activeParallaxY}
              onParallaxChange={(x, y) => setParallax({ x, y })}
              onUpdateLockConfig={onUpdateLockConfig}
              onUpdateAppearance={onUpdateAppearance}
              onUnlock={() => {
                setParallax({ x: 0, y: 0 });
                onChangeScreen('home');
              }}
              onToggleFlashlight={() => onToggleTile('flashlight')}
              onOpenCamera={() =>
                onOpenApp({
                  id: 'camera',
                  name: 'Cámara',
                  category: 'Fotos',
                  iconKey: 'camera',
                  accent: '#475569',
                })
              }
              onOpenNotifications={() => onSetPanel('notifications')}
              onTogglePlay={onTogglePlay}
              onNext={onNextTrack}
              onPrev={onPrevTrack}
              onSeek={onSeekTrack}
              onMinimizeMusic={() => {
                onUpdateLockConfig({ capsuleContent: 'music' });
                onChangeMusicDock('bar');
              }}
              onExpandMusic={() => onChangeMusicDock('expanded')}
            />
          ) : (
            <HomeScreen
              state={state}
              now={now}
              track={track}
              onChangeScreen={onChangeScreen}
              onOpenApp={onOpenApp}
              onSearchChange={onSearchChange}
              onOpenFolder={onOpenFolder}
              onTogglePlay={onTogglePlay}
              onNext={onNextTrack}
              onPrev={onPrevTrack}
              onSeek={onSeekTrack}
              onMinimizeMusic={() => onChangeMusicDock('bar')}
              onOpenLayersStudio={onOpenLayersStudio}
            />
          )}

          {/* Left-Side Notification Center */}
          {state.activePanel === 'notifications' && (
            <NotificationCenter
              state={state}
              now={now}
              onClose={() => onSetPanel('none')}
              onChangeFilter={onChangeNotificationFilter}
              onDismiss={onDismissNotification}
              onReply={onReplyNotification}
              onClearAll={onClearNotifications}
            />
          )}

          {/* Right-Side Control Center (live switch between folder layout & previous wide layout) */}
          {state.activePanel === 'control' &&
            (state.appearance.controlLayout === 'wide' ? (
              <ControlCenterWide
                state={state}
                track={track}
                onClose={() => onSetPanel('none')}
                onToggleTile={onToggleTile}
                onToggleEditMode={onToggleControlEdit}
                onMoveTile={onMoveTile}
                onToggleTileVisibility={onToggleTileVisibility}
                onToggleTileSize={onToggleTileSize}
                onChangeBrightness={onChangeBrightness}
                onChangeVolume={onChangeVolume}
                onDismissRedirectNotice={onDismissRedirectNotice}
                onEnableShizukuNow={onEnableShizukuNow}
                onTogglePlay={onTogglePlay}
                onNext={onNextTrack}
                onPrev={onPrevTrack}
                onMinimizeMusicToBar={() => {
                  onChangeMusicDock('bar');
                  onSetPanel('none');
                }}
              />
            ) : (
              <ControlCenter
                state={state}
                now={now}
                track={track}
                localTrackActive={localTrackActive}
                onClose={() => onSetPanel('none')}
                onLockScreen={() => {
                  onSetPanel('none');
                  onChangeScreen('lock');
                }}
                onToggleTile={onToggleTile}
                onToggleEditMode={onToggleControlEdit}
                onMoveTile={onMoveTile}
                onToggleTileVisibility={onToggleTileVisibility}
                onToggleTileSize={onToggleTileSize}
                onChangeBrightness={onChangeBrightness}
                onChangeVolume={onChangeVolume}
                onDismissRedirectNotice={onDismissRedirectNotice}
                onEnableShizukuNow={onEnableShizukuNow}
                onTogglePlay={onTogglePlay}
                onNext={onNextTrack}
                onPrev={onPrevTrack}
                onSeek={onSeekTrack}
                onLoadLocalAudio={onLoadLocalAudio}
                onMinimizeMusicToBar={() => {
                  onChangeMusicDock('bar');
                  onSetPanel('none');
                }}
              />
            ))}

          {/* Lightweight Simulated App Launch Card */}
          {state.activeAppNotice && (
            <div
              className="absolute inset-x-4 top-16 z-40 rounded-[22px] p-3.5 bg-neutral-900/86 border border-white/25 text-white flex items-center justify-between gap-2 animate-slide-up-soft"
              style={{ backdropFilter: 'blur(16px)' }}
            >
              <div>
                <div className="text-[11px] text-white/65">Abriendo aplicación</div>
                <div className="text-[14px] font-semibold">{state.activeAppNotice}</div>
              </div>
              <button
                type="button"
                onClick={onCloseAppNotice}
                aria-label="Cerrar vista previa de app"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Bottom Gesture Bar / "Rayita" where minimized music docks (hidden on AOD & avoids duplicating Super Cápsula music on Lock Screen) */}
          {!isAod && (
            <MusicBottomBar
              track={track}
              playing={state.music.playing}
              progressSec={state.music.progressSec}
              dockMode={
                isLockScreen && state.lockConfig.capsuleContent === 'music'
                  ? 'hidden'
                  : state.music.dockMode
              }
              glassBlur={state.appearance.glassBlur}
              accentColor={state.appearance.accentColor}
              onTogglePlay={onTogglePlay}
              onNext={onNextTrack}
              onChangeDockMode={(next) => {
                onChangeMusicDock(next);
                if (next === 'expanded') {
                  if (state.screen === 'lock') {
                    onSetPanel('none');
                  } else {
                    onSetPanel('control');
                  }
                }
              }}
              onGoHome={() => {
                if (state.activePanel !== 'none') {
                  onSetPanel('none');
                } else if (state.screen === 'lock') {
                  onChangeScreen('home');
                } else if (state.screen === 'library') {
                  onChangeScreen('home');
                }
              }}
            />
          )}

          {/* Full-screen Pure-Black OLED Always-On Display (AOD) Preview Overlay */}
          {isAod && (
            <button
              type="button"
              data-testid="lock-aod-overlay"
              onClick={() => onUpdateLockConfig({ aodPreview: false })}
              aria-label="Despertar pantalla desde vista AOD"
              className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-between py-16 px-6 text-white/70 cursor-pointer"
            >
              <div className="flex flex-col items-center text-center mt-8">
                <span className="text-[11.5px] font-medium text-white/45 tracking-wide mb-2">
                  {formatSpanishDate(now)}
                </span>
                <div
                  className="font-clock font-bold tabular-nums leading-[0.82] tracking-tight"
                  style={{
                    fontSize: `${Math.round(156 * state.lockConfig.clockScale)}px`,
                    color: 'rgba(255,255,255,0.68)',
                  }}
                >
                  {String(now.getHours()).padStart(2, '0')}:
                  {String(now.getMinutes()).padStart(2, '0')}
                </div>
                <div className="mt-6 flex items-center gap-3 text-[11px] text-white/42">
                  <span className="flex items-center gap-1">
                    <CloudSun className="w-3.5 h-3.5" /> 21°
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <BatteryCharging className="w-3.5 h-3.5 text-emerald-400/65" /> 89%
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 mb-2">
                <div className="w-12 h-12 rounded-full border border-white/25 flex items-center justify-center text-white/42">
                  <Fingerprint className="w-6 h-6" strokeWidth={1.3} />
                </div>
                <span className="text-[10px] text-white/38 tracking-wide">
                  Pantalla siempre activa · Pulsa para encender
                </span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Concise helper hint under device */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[12px] text-slate-500 dark:text-slate-400">
        <span>Izquierda: Notificaciones</span>
        <span aria-hidden="true">·</span>
        <span>Derecha: Control Shizuku</span>
        <span aria-hidden="true">·</span>
        <span>Abajo: Rayita musical</span>
      </div>
    </div>
  );
};
