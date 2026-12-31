/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_TRACKS,
  SVG_TEMPLATES,
  createDefaultLauncherState,
} from './lib/launcherData';
import {
  applyControlToggle,
  dismissNotification,
  hydrateLauncherState,
  moveSvgLayer,
  reorderTiles,
  replyToNotification,
  toggleTileSize,
  toggleTileVisibility,
} from './lib/launcherLogic';
import { LauncherState, StudioTab } from './lib/launcherTypes';
import { ambientAudio } from './lib/audioEngine';
import { PhoneFrame } from './components/PhoneFrame';
import { InspectorPanel } from './components/InspectorPanel';
import { OnboardingModal } from './components/OnboardingModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'mega-glass-launcher-state-v1';

export default function App() {
  const [state, setState] = useState<LauncherState>(() => {
    const saved =
      typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    const hydrated = hydrateLauncherState(saved);
    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    if (params?.get('autostart') === '1') {
      return { ...hydrated, onboardingDone: true };
    }
    return hydrated;
  });

  const [studioTab, setStudioTab] = useState<StudioTab>('control');
  const [now, setNow] = useState(() => new Date());
  const [showIslandFeedback, setShowIslandFeedback] = useState(false);
  const [localTrack, setLocalTrack] = useState<{
    title: string;
    artist: string;
    durationSec: number;
  } | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const audioUnlockedRef = useRef(false);

  const baseTrack = DEFAULT_TRACKS[state.music.trackIndex % DEFAULT_TRACKS.length];
  const track = localTrack
    ? {
        ...baseTrack,
        id: 'local-audio',
        title: localTrack.title,
        artist: localTrack.artist,
        durationSec: localTrack.durationSec,
      }
    : baseTrack;

  // Persist user customizations cleanly in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on large custom wallpapers
    }
  }, [state]);

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.appearance.theme === 'dark');
  }, [state.appearance.theme]);

  // Live clock
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Track progress timer when playing (reads real audioEl.currentTime when a local song is loaded)
  useEffect(() => {
    if (!state.music.playing) return;
    if (localTrack) {
      const id = window.setInterval(() => {
        const current = Math.floor(ambientAudio.getLocalCurrentTime());
        setState((prev) => ({
          ...prev,
          music: { ...prev.music, progressSec: Math.min(localTrack.durationSec, current) },
        }));
      }, 400);
      return () => window.clearInterval(id);
    }
    const id = window.setInterval(() => {
      setState((prev) => {
        const curTrack = DEFAULT_TRACKS[prev.music.trackIndex % DEFAULT_TRACKS.length];
        if (prev.music.progressSec + 1 >= curTrack.durationSec) {
          return {
            ...prev,
            music: {
              ...prev.music,
              trackIndex: (prev.music.trackIndex + 1) % DEFAULT_TRACKS.length,
              progressSec: 0,
            },
          };
        }
        return {
          ...prev,
          music: { ...prev.music, progressSec: prev.music.progressSec + 1 },
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.music.playing, localTrack]);

  // Sync optional ambient Web Audio volume once user presses play
  useEffect(() => {
    if (!audioUnlockedRef.current) return;
    ambientAudio.setVolume(state.volume, state.music.playing);
  }, [state.volume, state.music.playing]);

  const triggerIslandFeedback = () => {
    setShowIslandFeedback(true);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setShowIslandFeedback(false), 2100);
  };

  const handleToggleTile = (tileId: Parameters<typeof applyControlToggle>[1]) => {
    setState((prev) => applyControlToggle(prev, tileId, new Date()));
    triggerIslandFeedback();
  };

  const handleTogglePlay = () => {
    setState((prev) => {
      const nextPlaying = !prev.music.playing;
      const curTrack = DEFAULT_TRACKS[prev.music.trackIndex % DEFAULT_TRACKS.length];
      audioUnlockedRef.current = true;
      if (nextPlaying) {
        ambientAudio.startChord(curTrack.chordHz, prev.volume);
      } else {
        ambientAudio.stop();
      }
      return { ...prev, music: { ...prev.music, playing: nextPlaying } };
    });
  };

  const handleChangeTrack = (delta: number) => {
    if (localTrack) {
      ambientAudio.clearLocalAudio();
      setLocalTrack(null);
    }
    setState((prev) => {
      const nextIdx = (prev.music.trackIndex + delta + DEFAULT_TRACKS.length) % DEFAULT_TRACKS.length;
      if (prev.music.playing && audioUnlockedRef.current) {
        ambientAudio.startChord(DEFAULT_TRACKS[nextIdx].chordHz, prev.volume);
      }
      return {
        ...prev,
        music: { ...prev.music, trackIndex: nextIdx, progressSec: 0 },
      };
    });
  };

  const handleLoadLocalAudio = (file: File) => {
    audioUnlockedRef.current = true;
    ambientAudio.loadLocalAudioFile(file, state.volume, (meta) => {
      setLocalTrack(meta);
      setState((prev) => ({
        ...prev,
        music: { ...prev.music, playing: true, progressSec: 0 },
      }));
    });
  };

  const handleToggleApplySvgBanner = () => {
    setState((prev) => {
      const nextApplied = !prev.svgBannerApplied;
      const nextBanners = prev.banners.map((b) =>
        b.type === 'custom-svg' ? { ...b, enabled: nextApplied } : b
      );
      return { ...prev, svgBannerApplied: nextApplied, banners: nextBanners };
    });
  };

  return (
    <div className="min-h-screen bg-[#f4f5f7] dark:bg-[#090a0d] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar Contract: [Brand title] — [4 nav links] — [1 primary action] */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-neutral-800 bg-white/90 dark:bg-[#0d0f14]/90 backdrop-blur-md">
        <div className="max-w-[1220px] mx-auto h-full flex items-center justify-between gap-8">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              setState((p) => ({ ...p, screen: 'home', activePanel: 'none' }));
            }}
            className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Mega Glass Launcher
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-slate-600 dark:text-slate-400">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: 'home', activePanel: 'none' }))}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.screen === 'home' && state.activePanel === 'none'
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : ''
              }`}
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: 'lock', activePanel: 'none' }))}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.screen === 'lock' ? 'text-slate-900 dark:text-white font-semibold' : ''
              }`}
            >
              Bloqueo
            </button>
            <button
              type="button"
              onClick={() => {
                setStudioTab('control');
                setState((p) => ({ ...p, activePanel: 'control' }));
              }}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.activePanel === 'control' ? 'text-slate-900 dark:text-white font-semibold' : ''
              }`}
            >
              Control
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, activePanel: 'notifications' }))}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.activePanel === 'notifications'
                  ? 'text-slate-900 dark:text-white font-semibold'
                  : ''
              }`}
            >
              Notificaciones
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() =>
                setState((p) => ({
                  ...p,
                  music: { ...p.music, dockMode: p.music.dockMode === 'bar' ? 'expanded' : 'bar' },
                  activePanel: p.music.dockMode === 'bar' ? 'control' : 'none',
                }))
              }
              className="h-9 px-4 rounded-xl bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {state.music.dockMode === 'bar' ? 'Expandir música' : 'Enviar a rayita'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 items-start">
          {/* Interactive Live Phone */}
          <div className="flex flex-col items-center lg:sticky lg:top-24">
            <PhoneFrame
              state={state}
              now={now}
              track={track}
              showIslandFeedback={showIslandFeedback}
              localTrackActive={Boolean(localTrack)}
              onSetPanel={(activePanel) => setState((p) => ({ ...p, activePanel }))}
              onChangeScreen={(screen) =>
                setState((p) => ({
                  ...p,
                  screen,
                  activePanel: 'none',
                  openFolderId: null,
                  lockConfig:
                    screen !== 'lock' && p.lockConfig.aodPreview
                      ? { ...p.lockConfig, aodPreview: false }
                      : p.lockConfig,
                }))
              }
              onOpenApp={(app) => setState((p) => ({ ...p, activeAppNotice: app.name }))}
              onCloseAppNotice={() => setState((p) => ({ ...p, activeAppNotice: null }))}
              onSearchChange={(searchQuery) => setState((p) => ({ ...p, searchQuery }))}
              onOpenFolder={(openFolderId) => setState((p) => ({ ...p, openFolderId }))}
              onToggleTile={handleToggleTile}
              onToggleControlEdit={() =>
                setState((p) => ({ ...p, controlEditMode: !p.controlEditMode }))
              }
              onMoveTile={(id, dir) =>
                setState((p) => ({ ...p, tiles: reorderTiles(p.tiles, id, dir) }))
              }
              onToggleTileVisibility={(id) =>
                setState((p) => ({ ...p, tiles: toggleTileVisibility(p.tiles, id) }))
              }
              onToggleTileSize={(id) =>
                setState((p) => ({ ...p, tiles: toggleTileSize(p.tiles, id) }))
              }
              onChangeBrightness={(brightness) => setState((p) => ({ ...p, brightness }))}
              onChangeVolume={(volume) => setState((p) => ({ ...p, volume }))}
              onDismissRedirectNotice={() =>
                setState((p) => ({ ...p, settingsRedirectNotice: null }))
              }
              onEnableShizukuNow={() =>
                setState((p) => ({
                  ...p,
                  settingsRedirectNotice: null,
                  appearance: {
                    ...p.appearance,
                    shizukuEnabled: true,
                    shizukuPermissionGranted: true,
                  },
                }))
              }
              onChangeNotificationFilter={(notificationFilter) =>
                setState((p) => ({ ...p, notificationFilter }))
              }
              onDismissNotification={(id) =>
                setState((p) => ({ ...p, notifications: dismissNotification(p.notifications, id) }))
              }
              onReplyNotification={(id, text) =>
                setState((p) => ({
                  ...p,
                  notifications: replyToNotification(p.notifications, id, text),
                }))
              }
              onClearNotifications={() => setState((p) => ({ ...p, notifications: [] }))}
              onTogglePlay={handleTogglePlay}
              onNextTrack={() => handleChangeTrack(1)}
              onPrevTrack={() => handleChangeTrack(-1)}
              onSeekTrack={(progressSec) => {
                if (localTrack) ambientAudio.seekLocal(progressSec);
                setState((p) => ({ ...p, music: { ...p.music, progressSec } }));
              }}
              onLoadLocalAudio={handleLoadLocalAudio}
              onChangeMusicDock={(dockMode) =>
                setState((p) => ({ ...p, music: { ...p.music, dockMode } }))
              }
              onUpdateLockConfig={(patch) =>
                setState((p) => ({ ...p, lockConfig: { ...p.lockConfig, ...patch } }))
              }
              onUpdateAppearance={(patch) =>
                setState((p) => ({
                  ...p,
                  appearance: { ...p.appearance, ...patch },
                  toggles:
                    patch.theme !== undefined
                      ? { ...p.toggles, darkMode: patch.theme === 'dark' }
                      : p.toggles,
                }))
              }
              onOpenLayersStudio={() => {
                setStudioTab('layers');
                setState((p) => ({ ...p, activePanel: 'none' }));
              }}
            />
          </div>

          {/* Right-side Customization Studio */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
              <div>
                <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight text-balance">
                  Tu launcher de cristal, totalmente modificable
                </h1>
                <p className="text-[13.5px] text-slate-600 dark:text-slate-400 mt-1">
                  Prueba los gestos directamente en el teléfono o personaliza el centro de control, los banners y las capas SVG.
                </p>
              </div>
            </div>

            <InspectorPanel
              activeTab={studioTab}
              onChangeTab={setStudioTab}
              state={state}
              onUpdateAppearance={(patch) =>
                setState((p) => ({
                  ...p,
                  appearance: { ...p.appearance, ...patch },
                  toggles:
                    patch.theme !== undefined
                      ? { ...p.toggles, darkMode: patch.theme === 'dark' }
                      : p.toggles,
                }))
              }
              onUpdateLockConfig={(patch) =>
                setState((p) => ({ ...p, lockConfig: { ...p.lockConfig, ...patch } }))
              }
              onOpenLockScreen={() =>
                setState((p) => ({ ...p, screen: 'lock', activePanel: 'none' }))
              }
              onToggleBanner={(bannerId) =>
                setState((p) => ({
                  ...p,
                  banners: p.banners.map((b) =>
                    b.id === bannerId ? { ...b, enabled: !b.enabled } : b
                  ),
                }))
              }
              onMoveTile={(id, dir) =>
                setState((p) => ({ ...p, tiles: reorderTiles(p.tiles, id, dir) }))
              }
              onToggleTileVisibility={(id) =>
                setState((p) => ({ ...p, tiles: toggleTileVisibility(p.tiles, id) }))
              }
              onToggleTileSize={(id) =>
                setState((p) => ({ ...p, tiles: toggleTileSize(p.tiles, id) }))
              }
              onQuickTestMobileData={() => handleToggleTile('mobileData')}
              onOpenControlCenter={() => setState((p) => ({ ...p, activePanel: 'control' }))}
              onReplayOnboarding={() => setState((p) => ({ ...p, onboardingDone: false }))}
              onResetAll={() => {
                ambientAudio.stop();
                setState({ ...createDefaultLauncherState(), onboardingDone: true });
              }}
              onSelectSvgTemplate={(templateId) => {
                const tpl = SVG_TEMPLATES.find((t) => t.id === templateId);
                if (!tpl) return;
                setState((p) => ({
                  ...p,
                  svgTemplateId: tpl.id,
                  svgLayers: tpl.layers.map((l) => ({ ...l })),
                }));
              }}
              onUpdateSvgLayer={(layerId, patch) =>
                setState((p) => ({
                  ...p,
                  svgLayers: p.svgLayers.map((l) =>
                    l.id === layerId ? { ...l, ...patch } : l
                  ),
                }))
              }
              onMoveSvgLayer={(layerId, dir) =>
                setState((p) => ({ ...p, svgLayers: moveSvgLayer(p.svgLayers, layerId, dir) }))
              }
              onToggleApplySvgBanner={handleToggleApplySvgBanner}
              onResetSvgLayers={() => {
                const tpl =
                  SVG_TEMPLATES.find((t) => t.id === state.svgTemplateId) ?? SVG_TEMPLATES[0];
                setState((p) => ({
                  ...p,
                  svgLayers: tpl.layers.map((l) => ({ ...l })),
                }));
              }}
            />
          </div>
        </div>
      </main>

      {/* First-run 5-Slide Onboarding matching video */}
      {!state.onboardingDone && (
        <OnboardingModal
          onComplete={(isDefault) =>
            setState((p) => ({
              ...p,
              onboardingDone: true,
              isDefaultLauncher: isDefault,
              screen: 'home',
            }))
          }
        />
      )}
      <OfflineIndicator />
    </div>
  );
}
