import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Upload,
} from 'lucide-react';
import {
  ControlTileId,
  GlassAppearance,
  IconStyle,
  LauncherState,
  LockClockStyle,
  LockScreenConfig,
  StudioTab,
  SvgLayerItem,
  TileShape,
} from '../lib/launcherTypes';
import { ACCENT_SWATCHES, WALLPAPER_META } from '../lib/launcherData';
import { getSortedTiles } from '../lib/launcherLogic';
import { renderControlIcon } from './GlassIcons';
import { SvgLayersStudio } from './SvgLayersStudio';

interface InspectorPanelProps {
  activeTab: StudioTab;
  onChangeTab: (tab: StudioTab) => void;
  state: LauncherState;
  onUpdateAppearance: (patch: Partial<GlassAppearance>) => void;
  onUpdateLockConfig: (patch: Partial<LockScreenConfig>) => void;
  onOpenLockScreen: () => void;
  onToggleBanner: (bannerId: string) => void;
  onMoveTile: (tileId: ControlTileId, dir: 'up' | 'down') => void;
  onToggleTileVisibility: (tileId: ControlTileId) => void;
  onToggleTileSize: (tileId: ControlTileId) => void;
  onQuickTestMobileData: () => void;
  onOpenControlCenter: () => void;
  onReplayOnboarding: () => void;
  onResetAll: () => void;
  onSelectSvgTemplate: (id: string) => void;
  onUpdateSvgLayer: (id: string, patch: Partial<SvgLayerItem>) => void;
  onMoveSvgLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleApplySvgBanner: () => void;
  onResetSvgLayers: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  activeTab,
  onChangeTab,
  state,
  onUpdateAppearance,
  onUpdateLockConfig,
  onOpenLockScreen,
  onToggleBanner,
  onMoveTile,
  onToggleTileVisibility,
  onToggleTileSize,
  onQuickTestMobileData,
  onOpenControlCenter,
  onReplayOnboarding,
  onResetAll,
  onSelectSvgTemplate,
  onUpdateSvgLayer,
  onMoveSvgLayer,
  onToggleApplySvgBanner,
  onResetSvgLayers,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const sortedTiles = getSortedTiles(state.tiles);

  const handleUploadWallpaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAppearance({ wallpaper: 'custom', customWallpaperUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      aria-label="Panel de personalización del launcher"
      className="flex flex-col bg-white dark:bg-[#111318] border border-slate-200 dark:border-neutral-800 rounded-3xl overflow-hidden"
    >
      {/* Segmented Tabs */}
      <div className="p-2 border-b border-slate-200 dark:border-neutral-800 bg-slate-50/70 dark:bg-neutral-900/50">
        <div
          role="tablist"
          aria-label="Secciones de configuración"
          className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-neutral-800"
        >
          {(
            [
              { id: 'control', label: 'Control y Shizuku' },
              { id: 'appearance', label: 'Cristal y banners' },
              { id: 'layers', label: 'Capas SVG' },
            ] as Array<{ id: StudioTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`h-9 px-2 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-neutral-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6 flex-1 overflow-y-auto max-h-[700px] flex flex-col gap-6">
        {activeTab === 'control' && (
          <>
            {/* Shizuku Direct Action Bridge */}
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4.5 h-4.5 text-[#5b5ce6]" />
                    <span>Control directo vía Shizuku</span>
                  </h2>
                  <p className="text-[13px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Permite encender y apagar datos móviles, Wi-Fi o Bluetooth directamente desde el centro de control sin abrir los ajustes del teléfono.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.appearance.shizukuEnabled}
                  aria-label="Activar modo directo Shizuku"
                  onClick={() =>
                    onUpdateAppearance({ shizukuEnabled: !state.appearance.shizukuEnabled })
                  }
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                    state.appearance.shizukuEnabled ? 'bg-[#5b5ce6]' : 'bg-slate-300 dark:bg-neutral-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      state.appearance.shizukuEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onQuickTestMobileData}
                  className="h-9 px-3.5 rounded-xl bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Probar datos ({state.toggles.mobileData ? 'Apagar' : 'Encender'})
                </button>
                <button
                  type="button"
                  onClick={onOpenControlCenter}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-neutral-800 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Abrir panel derecho
                </button>
              </div>

              {/* Command Log showing svc data enable / disable vs settings fallback */}
              <div className="rounded-2xl bg-slate-950 text-slate-100 p-3.5 font-mono text-[11.5px] flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 text-[10.5px] font-sans mb-0.5">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Registro de comandos ejecutados</span>
                </div>
                {state.shizukuLogs.slice(0, 4).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col border-t border-white/10 pt-1.5 first:border-t-0 first:pt-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-400 tabular-nums">
                      <span>{log.label}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <div
                      className={`truncate ${
                        log.mode === 'shizuku' ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      $ {log.command}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Layout Variant Switcher */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-col gap-2.5">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                  Diseño del centro de control
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Alterna entre el nuevo panel con carpetas o la variante de ancho anterior guardada en carpeta separada.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="layout-folders-btn"
                  onClick={() => {
                    onUpdateAppearance({ controlLayout: 'folders' });
                    onOpenControlCenter();
                  }}
                  className={`h-9 px-3 rounded-xl text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    state.appearance.controlLayout !== 'wide'
                      ? 'bg-[#5b5ce6]/10 border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200'
                      : 'border-slate-200 dark:border-neutral-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Carpetas (nuevo)
                </button>
                <button
                  type="button"
                  data-testid="layout-wide-btn"
                  onClick={() => {
                    onUpdateAppearance({ controlLayout: 'wide' });
                    onOpenControlCenter();
                  }}
                  className={`h-9 px-3 rounded-xl text-[12.5px] font-medium border transition-colors cursor-pointer ${
                    state.appearance.controlLayout === 'wide'
                      ? 'bg-[#5b5ce6]/10 border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200'
                      : 'border-slate-200 dark:border-neutral-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Ancho anterior
                </button>
              </div>
            </div>

            {/* Control Center Tile Order & Visibility */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-col gap-3">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                  Organizar botones del centro de control
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Cambia el orden, el tamaño (1×1 o 2×1) o la visibilidad de cada control.
                </p>
              </div>

              <div className="flex flex-col divide-y divide-slate-200 dark:divide-neutral-800 border-t border-b border-slate-200 dark:border-neutral-800">
                {sortedTiles.map((tile, idx) => (
                  <div
                    key={tile.id}
                    className={`py-2.5 flex items-center justify-between gap-2 ${
                      tile.visible ? '' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                        {renderControlIcon(tile.id, 'w-4 h-4')}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate">
                          {tile.label}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tile.size} · {tile.requiresPrivilege ? 'Directo Shizuku' : 'Sistema'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleTileSize(tile.id)}
                        aria-label={`Alternar tamaño de ${tile.label}`}
                        title="Cambiar tamaño 1×1 / 2×1"
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        {tile.size === '2x1' ? (
                          <Minimize2 className="w-3.5 h-3.5" />
                        ) : (
                          <Maximize2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveTile(tile.id, 'up')}
                        disabled={idx === 0}
                        aria-label={`Mover arriba ${tile.label}`}
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveTile(tile.id, 'down')}
                        disabled={idx === sortedTiles.length - 1}
                        aria-label={`Mover abajo ${tile.label}`}
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleTileVisibility(tile.id)}
                        aria-label={`${tile.visible ? 'Ocultar' : 'Mostrar'} ${tile.label}`}
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        {tile.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'appearance' && (
          <>
            {/* Wallpapers */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
                  Fondos de pantalla
                </h2>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadWallpaper}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-neutral-700 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir foto</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {WALLPAPER_META.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onUpdateAppearance({ wallpaper: wp.id })}
                    className={`rounded-2xl p-2 text-left border transition-all cursor-pointer ${
                      state.appearance.wallpaper === wp.id
                        ? 'border-[#5b5ce6] ring-2 ring-[#5b5ce6]/20'
                        : 'border-slate-200 dark:border-neutral-800 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className="h-14 rounded-xl mb-2"
                      style={{ background: wp.swatch }}
                    />
                    <div className="text-[12.5px] font-semibold text-slate-900 dark:text-white">
                      {wp.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {wp.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Glass Material Sliders */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-col gap-3">
              <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                Material de cristal
              </h3>
              <label className="flex items-center gap-3 text-[12.5px] text-slate-700 dark:text-slate-300">
                <span className="w-24 shrink-0">Desenfoque</span>
                <input
                  type="range"
                  min={4}
                  max={28}
                  value={state.appearance.glassBlur}
                  onChange={(e) => onUpdateAppearance({ glassBlur: Number(e.target.value) })}
                  className="flex-1 cursor-pointer accent-[#5b5ce6]"
                />
                <span className="w-10 text-right tabular-nums text-slate-500">
                  {state.appearance.glassBlur}px
                </span>
              </label>
              <label className="flex items-center gap-3 text-[12.5px] text-slate-700 dark:text-slate-300">
                <span className="w-24 shrink-0">Translucidez</span>
                <input
                  type="range"
                  min={14}
                  max={68}
                  value={state.appearance.glassOpacity}
                  onChange={(e) => onUpdateAppearance({ glassOpacity: Number(e.target.value) })}
                  className="flex-1 cursor-pointer accent-[#5b5ce6]"
                />
                <span className="w-10 text-right tabular-nums text-slate-500">
                  {state.appearance.glassOpacity}%
                </span>
              </label>

              {/* Accent Colors */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[12.5px] text-slate-700 dark:text-slate-300 w-24 shrink-0">
                  Acento
                </span>
                <div className="flex items-center gap-2">
                  {ACCENT_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => onUpdateAppearance({ accentColor: sw.hex })}
                      aria-label={sw.label}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                        state.appearance.accentColor === sw.hex
                          ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-[#111318] scale-105'
                          : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Icon Style & Shape */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Estilo de iconos
                </span>
                <div className="flex flex-col gap-1.5">
                  {(
                    [
                      { id: 'glass', label: 'Cristal claro' },
                      { id: 'dark-glass', label: 'Cristal oscuro' },
                      { id: 'color', label: 'Color clásico' },
                    ] as Array<{ id: IconStyle; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        onUpdateAppearance({
                          iconStyle: item.id,
                          theme: item.id === 'dark-glass' ? 'dark' : 'light',
                        })
                      }
                      className={`h-9 px-3 rounded-lg text-[12.5px] font-medium text-left cursor-pointer ${
                        state.appearance.iconStyle === item.id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Forma de iconos y tiles
                </span>
                <div className="flex flex-col gap-1.5">
                  {(
                    [
                      { id: 'squircle', label: 'Redondeado suave' },
                      { id: 'circle', label: 'Circular' },
                      { id: 'pill', label: 'Cápsula amplia' },
                    ] as Array<{ id: TileShape; label: string }>
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onUpdateAppearance({ tileShape: item.id })}
                      className={`h-9 px-3 rounded-lg text-[12.5px] font-medium text-left cursor-pointer ${
                        state.appearance.tileShape === item.id
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Home Banners Toggles */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-col gap-2.5">
              <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                Banners y widgets en inicio
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {state.banners.map((banner) => (
                  <button
                    key={banner.id}
                    type="button"
                    aria-pressed={banner.enabled}
                    onClick={() => onToggleBanner(banner.id)}
                    className={`h-9 px-3 rounded-xl text-[12.5px] font-medium flex items-center justify-between border transition-colors cursor-pointer ${
                      banner.enabled
                        ? 'bg-[#5b5ce6]/10 border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200'
                        : 'border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="truncate">{banner.title}</span>
                    <span className="text-[10.5px]">{banner.enabled ? 'Sí' : 'No'}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Lock Screen Quick Controls */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                    Pantalla de bloqueo 3D
                  </h3>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    Reloj gigante condensado, relieve y vista AOD.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenLockScreen}
                  className="h-8 px-3 rounded-lg bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  Abrir bloqueo
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'alpine-peak', label: 'Cumbre alpina' },
                    { id: 'ocean-sail', label: 'Velero azul' },
                    { id: 'match-home', label: 'Igual inicio' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onUpdateLockConfig({ wallpaper: item.id });
                      onOpenLockScreen();
                    }}
                    className={`h-8 px-2 rounded-lg text-[11.5px] font-medium border cursor-pointer truncate ${
                      state.lockConfig.wallpaper === item.id
                        ? 'border-[#5b5ce6] bg-[#5b5ce6]/10 text-[#4546c7] dark:text-indigo-200'
                        : 'border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'tall-solid', label: 'Sólida' },
                    { id: 'tall-glass', label: 'Cristal' },
                    { id: 'tall-outline', label: 'Contorno' },
                    { id: 'bold', label: 'Moderna' },
                  ] as Array<{ id: LockClockStyle; label: string }>
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateLockConfig({ clockStyle: st.id })}
                    className={`h-8 rounded-lg text-[11.5px] font-medium cursor-pointer ${
                      state.lockConfig.clockStyle === st.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateLockConfig({ parallax3D: !state.lockConfig.parallax3D })
                  }
                  className={`h-8 px-3 rounded-lg border text-[12px] font-medium cursor-pointer ${
                    state.lockConfig.parallax3D
                      ? 'border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200 bg-[#5b5ce6]/8'
                      : 'border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Parallax 3D: {state.lockConfig.parallax3D ? 'Sí' : 'No'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateLockConfig({ aodPreview: !state.lockConfig.aodPreview });
                    onOpenLockScreen();
                  }}
                  className={`h-8 px-3 rounded-lg border text-[12px] font-medium cursor-pointer ${
                    state.lockConfig.aodPreview
                      ? 'border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200 bg-[#5b5ce6]/8'
                      : 'border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Vista AOD: {state.lockConfig.aodPreview ? 'Activa' : 'Off'}
                </button>
              </div>
            </div>

            {/* General Preferences & Reset */}
            <div className="border-t border-slate-200 dark:border-neutral-800 pt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateAppearance({ depthEffect: !state.appearance.depthEffect })
                }
                className={`h-9 px-3 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                  state.appearance.depthEffect
                    ? 'border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200 bg-[#5b5ce6]/8'
                    : 'border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                Efecto profundidad: {state.appearance.depthEffect ? 'Sí' : 'No'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateAppearance({ showSearchBar: !state.appearance.showSearchBar })
                }
                className={`h-9 px-3 rounded-xl border text-[12.5px] font-medium cursor-pointer ${
                  state.appearance.showSearchBar
                    ? 'border-[#5b5ce6] text-[#4546c7] dark:text-indigo-200 bg-[#5b5ce6]/8'
                    : 'border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                Barra Buscar: {state.appearance.showSearchBar ? 'Sí' : 'No'}
              </button>
              <button
                type="button"
                onClick={onReplayOnboarding}
                className="h-9 px-3 rounded-xl border border-slate-200 dark:border-neutral-700 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer"
              >
                Ver introducción
              </button>
              <button
                type="button"
                onClick={onResetAll}
                className="h-9 px-3 rounded-xl text-[12.5px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer</span>
              </button>
            </div>
          </>
        )}

        {activeTab === 'layers' && (
          <SvgLayersStudio
            layers={state.svgLayers}
            templateId={state.svgTemplateId}
            appliedToHome={state.svgBannerApplied}
            onSelectTemplate={onSelectSvgTemplate}
            onUpdateLayer={onUpdateSvgLayer}
            onMoveLayer={onMoveSvgLayer}
            onToggleApplyBanner={onToggleApplySvgBanner}
            onReset={onResetSvgLayers}
          />
        )}
      </div>
    </section>
  );
};
