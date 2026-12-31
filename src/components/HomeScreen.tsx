import React, { useMemo } from 'react';
import {
  BatteryCharging,
  Calendar,
  CloudSun,
  Globe,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { AppItem, HomeBannerConfig, LauncherState, MusicTrack } from '../lib/launcherTypes';
import { DEFAULT_APPS, DEFAULT_FOLDERS, LIBRARY_CATEGORIES } from '../lib/launcherData';
import { buildSvgMarkup, filterApps, formatTimeClock } from '../lib/launcherLogic';
import { GlassAppIcon, getShapeRadiusClass } from './GlassIcons';
import { MusicCard } from './MusicCard';

interface HomeScreenProps {
  state: LauncherState;
  now: Date;
  track: MusicTrack;
  onChangeScreen: (screen: 'home' | 'library') => void;
  onOpenApp: (app: AppItem) => void;
  onSearchChange: (q: string) => void;
  onOpenFolder: (folderId: string | null) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onMinimizeMusic: () => void;
  onOpenLayersStudio: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  state,
  now,
  track,
  onChangeScreen,
  onOpenApp,
  onSearchChange,
  onOpenFolder,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onMinimizeMusic,
  onOpenLayersStudio,
}) => {
  const dockApps = DEFAULT_APPS.filter((a) => a.inDock);
  const gridApps = DEFAULT_APPS.filter((a) => !a.inDock && ['clock', 'calendar', 'settings', 'contacts', 'store', 'facebook', 'camera', 'photos'].includes(a.id));
  const filteredApps = filterApps(DEFAULT_APPS, state.searchQuery);
  const openFolder = DEFAULT_FOLDERS.find((f) => f.id === state.openFolderId) ?? null;

  const isDark = state.appearance.theme === 'dark';
  const widgetBg = isDark
    ? `rgba(18,22,32,${Math.max(0.36, state.appearance.glassOpacity / 100).toFixed(2)})`
    : `rgba(255,255,255,${Math.max(0.18, state.appearance.glassOpacity / 120).toFixed(2)})`;

  const widgetStyle: React.CSSProperties = {
    background: widgetBg,
    backdropFilter: `blur(${state.appearance.glassBlur}px) saturate(160%)`,
    WebkitBackdropFilter: `blur(${state.appearance.glassBlur}px) saturate(160%)`,
    border: '1px solid rgba(255,255,255,0.28)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 8px 20px rgba(0,0,0,0.16)',
  };

  const sanitizedBanner = useMemo(() => {
    return DOMPurify.sanitize(buildSvgMarkup(state.svgLayers), { USE_PROFILES: { svg: true } });
  }, [state.svgLayers]);

  const activeBanners: HomeBannerConfig[] = state.banners.filter(
    (b) => b.enabled && (b.type !== 'custom-svg' || state.svgBannerApplied)
  );

  const renderBannerCard = (banner: HomeBannerConfig) => {
    const colSpan = banner.span === '2x1' ? 'col-span-2' : 'col-span-1';

    if (banner.type === 'weather') {
      return (
        <div key={banner.id} style={widgetStyle} className={`${colSpan} rounded-[22px] p-3 text-white flex flex-col justify-between min-h-[104px]`}>
          <div className="flex items-center justify-between text-[11px] text-white/80">
            <span>Tiempo</span>
            <CloudSun className="w-4 h-4 text-amber-200" />
          </div>
          <div>
            <div className="text-[28px] font-bold leading-none tabular-nums">21°</div>
            <div className="text-[10.5px] text-white/75 mt-1">Cielo despejado</div>
          </div>
        </div>
      );
    }

    if (banner.type === 'clock') {
      return (
        <div key={banner.id} style={widgetStyle} className={`${colSpan} rounded-[22px] p-3 text-white flex flex-col justify-between min-h-[104px]`}>
          <div className="flex items-center justify-between text-[11px] text-white/80">
            <span>Reloj mundial</span>
            <Globe className="w-3.5 h-3.5 text-white/75" />
          </div>
          <div>
            <div className="text-[24px] font-bold leading-none tabular-nums">
              {formatTimeClock(now, state.appearance.showClockSeconds)}
            </div>
            <div className="text-[10.5px] text-white/75 mt-1">Hora local</div>
          </div>
        </div>
      );
    }

    if (banner.type === 'calendar') {
      return (
        <div key={banner.id} style={widgetStyle} className={`${colSpan} rounded-[22px] p-3 text-white flex items-center justify-between gap-2 min-h-[84px]`}>
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-200">
              Diciembre
            </span>
            <span className="text-[30px] font-bold leading-none tabular-nums mt-0.5">30</span>
            <span className="text-[11px] text-white/80 mt-0.5">Miércoles · 2 eventos</span>
          </div>
          <Calendar className="w-6 h-6 text-white/70 shrink-0" />
        </div>
      );
    }

    if (banner.type === 'battery') {
      return (
        <div key={banner.id} style={widgetStyle} className={`${colSpan} rounded-[22px] p-3 text-white flex flex-col justify-between min-h-[104px]`}>
          <div className="flex items-center justify-between text-[11px] text-white/80">
            <span>Batería</span>
            <BatteryCharging className="w-4 h-4 text-emerald-300" />
          </div>
          <div>
            <div className="text-[26px] font-bold leading-none tabular-nums">89%</div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div className="h-full w-[89%] rounded-full bg-emerald-300" />
            </div>
          </div>
        </div>
      );
    }

    if (banner.type === 'memories') {
      return (
        <div
          key={banner.id}
          className={`${colSpan} rounded-[22px] p-3 text-white flex flex-col justify-between min-h-[104px] border border-white/28 shadow-md`}
          style={{
            background: 'linear-gradient(145deg, rgba(180,83,9,0.58), rgba(67,56,202,0.52))',
            backdropFilter: `blur(${state.appearance.glassBlur}px)`,
          }}
        >
          <div className="flex items-center justify-between text-[11px] text-white/85">
            <span>Recuerdos</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          </div>
          <div>
            <div className="text-[12px] font-semibold leading-tight">Un día como hoy</div>
            <div className="text-[10px] text-white/75 mt-0.5">4 fotos guardadas</div>
          </div>
        </div>
      );
    }

    return (
      <button
        key={banner.id}
        type="button"
        onClick={onOpenLayersStudio}
        aria-label="Editar banner SVG personalizado"
        className={`${colSpan} w-full rounded-[22px] overflow-hidden border border-white/30 shadow-md h-[108px] cursor-pointer hover:brightness-105 transition-all block p-0 [&>svg]:block [&>svg]:w-full [&>svg]:h-full`}
        dangerouslySetInnerHTML={{ __html: sanitizedBanner }}
      />
    );
  };

  return (
    <div
      data-testid={state.screen === 'library' ? 'app-library-screen' : 'home-screen'}
      className="relative flex-1 flex flex-col px-4 pt-2 pb-1 overflow-hidden"
    >
      {/* Scrollable Home / Library body */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-2">
        {state.searchQuery.trim().length > 0 ? (
          <div className="mt-2 animate-slide-up-soft">
            <div className="text-[11px] font-medium text-white/80 mb-2 px-1">
              Resultados para “{state.searchQuery}” ({filteredApps.length})
            </div>
            {filteredApps.length === 0 ? (
              <div style={widgetStyle} className="rounded-[22px] p-4 text-center text-white/85 text-[12px]">
                No se encontraron aplicaciones con ese nombre.
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-x-2 gap-y-4 px-0.5">
                {filteredApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => onOpenApp(app)}
                    className="flex flex-col items-center gap-1 group cursor-pointer focus-visible:outline-none"
                  >
                    <GlassAppIcon
                      iconKey={app.iconKey}
                      accent={app.accent}
                      iconStyle={state.appearance.iconStyle}
                      shape={state.appearance.tileShape}
                      blurPx={state.appearance.glassBlur}
                    />
                    <span className="text-[10.5px] font-medium text-white drop-shadow-sm truncate w-full text-center">
                      {app.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : state.screen === 'library' ? (
          <div className="mt-1 animate-slide-up-soft">
            <div className="text-[12px] font-semibold text-white/95 mb-2.5 px-1">
              Biblioteca de apps
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {LIBRARY_CATEGORIES.map((cat) => (
                <div key={cat.title} className="flex flex-col items-center gap-1">
                  <div
                    style={widgetStyle}
                    className="w-full rounded-[22px] p-2.5 grid grid-cols-2 gap-2 place-items-center"
                  >
                    {cat.appIds.map((id) => {
                      const app = DEFAULT_APPS.find((a) => a.id === id);
                      if (!app) return null;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => onOpenApp(app)}
                          aria-label={`Abrir ${app.name}`}
                          className="transition-transform active:scale-95 cursor-pointer"
                        >
                          <GlassAppIcon
                            iconKey={app.iconKey}
                            accent={app.accent}
                            iconStyle={state.appearance.iconStyle}
                            shape={state.appearance.tileShape}
                            blurPx={state.appearance.glassBlur}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-medium text-white/90 drop-shadow-sm">
                    {cat.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 mt-1">
            {/* Home Banners & Widgets */}
            {state.appearance.showBannerStrip && activeBanners.length > 0 && (
              <div className="grid grid-cols-2 gap-2.5">
                {activeBanners.map(renderBannerCard)}
              </div>
            )}

            {/* Custom SVG Banner shortcut when applied outside banner strip */}
            {!state.appearance.showBannerStrip && state.svgBannerApplied && (
              <button
                type="button"
                onClick={onOpenLayersStudio}
                className="rounded-[22px] overflow-hidden border border-white/28 shadow-md h-[104px] cursor-pointer"
                dangerouslySetInnerHTML={{ __html: sanitizedBanner }}
              />
            )}

            {/* App Grid (4 columns, translucent monochrome glass icons matching video) */}
            <div className="grid grid-cols-4 gap-x-2 gap-y-3.5 px-0.5 mt-1">
              {gridApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onOpenApp(app)}
                  className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95 transition-transform focus-visible:outline-none"
                >
                  <GlassAppIcon
                    iconKey={app.iconKey}
                    accent={app.accent}
                    iconStyle={state.appearance.iconStyle}
                    shape={state.appearance.tileShape}
                    blurPx={state.appearance.glassBlur}
                  />
                  <span className="text-[10.5px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] truncate w-full text-center">
                    {app.name}
                  </span>
                </button>
              ))}

              {/* Expandable 2x2 Glass Folder (like frame 0:17 in video) */}
              {DEFAULT_FOLDERS.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => onOpenFolder(folder.id)}
                  aria-label={`Abrir carpeta ${folder.name}`}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95 transition-transform focus-visible:outline-none"
                >
                  <div
                    className={`w-[54px] h-[54px] ${getShapeRadiusClass(state.appearance.tileShape)} p-1.5 grid grid-cols-2 gap-1 place-items-center`}
                    style={widgetStyle}
                  >
                    {folder.appIds.map((id) => {
                      const app = DEFAULT_APPS.find((a) => a.id === id);
                      if (!app) return null;
                      return (
                        <GlassAppIcon
                          key={app.id}
                          iconKey={app.iconKey}
                          accent={app.accent}
                          iconStyle={state.appearance.iconStyle}
                          shape={state.appearance.tileShape}
                          blurPx={state.appearance.glassBlur}
                          size="sm"
                        />
                      );
                    })}
                  </div>
                  <span className="text-[10.5px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] truncate w-full text-center">
                    {folder.name}
                  </span>
                </button>
              ))}
            </div>

            {/* Optional Expanded Music Card right on Home (swipe down sends to rayita!) */}
            {state.music.dockMode === 'expanded' && !state.appearance.dockMusicAtBottomBar && (
              <div className="mt-1">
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
                  onMinimizeToBar={onMinimizeMusic}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Page Switcher Dots + Search Pill */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Páginas de inicio">
          <button
            type="button"
            role="tab"
            aria-selected={state.screen === 'home'}
            aria-label="Página de inicio"
            onClick={() => onChangeScreen('home')}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              state.screen === 'home' ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
            }`}
          />
          <button
            type="button"
            role="tab"
            aria-selected={state.screen === 'library'}
            aria-label="Biblioteca de apps"
            onClick={() => onChangeScreen('library')}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              state.screen === 'library' ? 'w-5 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/75'
            }`}
          />
        </div>

        {state.appearance.showSearchBar && (
          <div
            style={widgetStyle}
            className="flex items-center gap-1.5 rounded-full px-3 h-[30px] w-[142px] text-white"
          >
            <Search className="w-3.5 h-3.5 text-white/80 shrink-0" />
            <input
              type="text"
              value={state.searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar"
              aria-label="Buscar aplicaciones"
              className="bg-transparent text-[11.5px] font-medium placeholder:text-white/75 text-white outline-none w-full min-w-0"
            />
            {state.searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpiar búsqueda"
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Glass Dock (4 pinned apps matching video) */}
      <div
        className="mt-2 rounded-[26px] px-3 py-2.5 flex items-center justify-between gap-2"
        style={{
          background: isDark ? 'rgba(18,20,28,0.48)' : 'rgba(255,255,255,0.22)',
          backdropFilter: `blur(${state.appearance.glassBlur}px) saturate(165%)`,
          WebkitBackdropFilter: `blur(${state.appearance.glassBlur}px) saturate(165%)`,
          border: '1px solid rgba(255,255,255,0.34)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5), 0 10px 24px rgba(0,0,0,0.22)',
        }}
      >
        {dockApps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => onOpenApp(app)}
            aria-label={`Abrir ${app.name}`}
            className="relative active:scale-95 transition-transform cursor-pointer focus-visible:outline-none"
          >
            <GlassAppIcon
              iconKey={app.iconKey}
              accent={app.accent}
              iconStyle={state.appearance.iconStyle}
              shape={state.appearance.tileShape}
              blurPx={state.appearance.glassBlur}
            />
            {app.badgeCount ? (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums shadow">
                {app.badgeCount}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Expanded Folder Overlay */}
      {openFolder && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center p-5 bg-black/40"
          style={{ backdropFilter: 'blur(12px)' }}
          onClick={() => onOpenFolder(null)}
        >
          <div
            className="w-full max-w-[260px] rounded-[28px] p-4 text-white animate-slide-up-soft"
            style={widgetStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[15px] font-semibold">{openFolder.name}</span>
              <button
                type="button"
                onClick={() => onOpenFolder(null)}
                aria-label="Cerrar carpeta"
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {openFolder.appIds.map((id) => {
                const app = DEFAULT_APPS.find((a) => a.id === id);
                if (!app) return null;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      onOpenFolder(null);
                      onOpenApp(app);
                    }}
                    className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <GlassAppIcon
                      iconKey={app.iconKey}
                      accent={app.accent}
                      iconStyle={state.appearance.iconStyle}
                      shape={state.appearance.tileShape}
                      blurPx={state.appearance.glassBlur}
                      size="lg"
                    />
                    <span className="text-[11px] font-medium">{app.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
