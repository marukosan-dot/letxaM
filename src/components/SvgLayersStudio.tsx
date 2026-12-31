import React, { useMemo } from 'react';
import { ArrowDown, ArrowUp, Check, Download, Eye, EyeOff, RotateCcw } from 'lucide-react';
import DOMPurify from 'dompurify';
import { SvgLayerItem } from '../lib/launcherTypes';
import { SVG_TEMPLATES } from '../lib/launcherData';
import { buildSvgMarkup } from '../lib/launcherLogic';

interface SvgLayersStudioProps {
  layers: SvgLayerItem[];
  templateId: string;
  appliedToHome: boolean;
  onSelectTemplate: (templateId: string) => void;
  onUpdateLayer: (layerId: string, patch: Partial<SvgLayerItem>) => void;
  onMoveLayer: (layerId: string, dir: 'up' | 'down') => void;
  onToggleApplyBanner: () => void;
  onReset: () => void;
}

/**
 * 100% local editable layered SVG studio (no paid API key required).
 * Uses DOMPurify with { USE_PROFILES: { svg: true } } before mounting SVG markup.
 */
export const SvgLayersStudio: React.FC<SvgLayersStudioProps> = ({
  layers,
  templateId,
  appliedToHome,
  onSelectTemplate,
  onUpdateLayer,
  onMoveLayer,
  onToggleApplyBanner,
  onReset,
}) => {
  const rawSvg = useMemo(() => buildSvgMarkup(layers), [layers]);
  const safeSvg = useMemo(
    () => DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } }),
    [rawSvg]
  );

  const handleExport = () => {
    const blob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `banner-mega-glass-${templateId}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">
          Estudio de capas SVG editables
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-slate-400 mt-1">
          Personaliza banners para tu pantalla de inicio y bloqueo: activa o reordena capas, edita el texto en vivo, ajusta colores y exporta en formato SVG.
        </p>
      </div>

      {/* Template Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {SVG_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onSelectTemplate(tpl.id)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tpl.id === templateId
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-700'
            }`}
          >
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Live Sanitized SVG Canvas */}
      <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-neutral-800 bg-slate-950 aspect-[360/156] w-full shadow-sm">
        <div
          className="w-full h-full [&>svg]:block [&>svg]:w-full [&>svg]:h-full"
          dangerouslySetInnerHTML={{ __html: safeSvg }}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleApplyBanner}
          className={`h-10 px-4 rounded-xl text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            appliedToHome
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-[#5b5ce6] text-white hover:bg-[#4d4ed6]'
          }`}
        >
          {appliedToHome && <Check className="w-4 h-4" />}
          <span>{appliedToHome ? 'Banner activo en pantalla' : 'Aplicar banner en inicio'}</span>
        </button>

        <button
          type="button"
          onClick={handleExport}
          className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-neutral-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-neutral-800 text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Exportar .svg</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="h-10 px-3 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer</span>
        </button>
      </div>

      {/* Editable Layer List */}
      <div className="flex flex-col divide-y divide-slate-200 dark:divide-neutral-800 border-t border-b border-slate-200 dark:border-neutral-800">
        {layers.map((layer, index) => (
          <div key={layer.id} className="py-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => onUpdateLayer(layer.id, { visible: !layer.visible })}
                  aria-label={`${layer.visible ? 'Ocultar' : 'Mostrar'} capa ${layer.name}`}
                  className="w-8 h-8 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
                >
                  {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 opacity-50" />}
                </button>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate">
                    {layer.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Capa {index + 1} · {layer.kind === 'text' ? 'Texto' : 'Gráfico vector'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="color"
                  value={layer.fill}
                  onChange={(e) => onUpdateLayer(layer.id, { fill: e.target.value })}
                  aria-label={`Color de ${layer.name}`}
                  className="w-7 h-7 rounded cursor-pointer border border-slate-200 dark:border-neutral-700 bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => onMoveLayer(layer.id, 'up')}
                  disabled={index === 0}
                  aria-label={`Subir capa ${layer.name}`}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveLayer(layer.id, 'down')}
                  disabled={index === layers.length - 1}
                  aria-label={`Bajar capa ${layer.name}`}
                  className="w-7 h-7 rounded-lg border border-slate-200 dark:border-neutral-700 flex items-center justify-center text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {layer.kind === 'text' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-10">
                <input
                  type="text"
                  value={layer.text ?? ''}
                  onChange={(e) => onUpdateLayer(layer.id, { text: e.target.value })}
                  aria-label="Texto principal del banner"
                  placeholder="Título principal"
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[13px] text-slate-900 dark:text-white outline-none focus:border-[#5b5ce6]"
                />
                <input
                  type="text"
                  value={layer.subtitle ?? ''}
                  onChange={(e) => onUpdateLayer(layer.id, { subtitle: e.target.value })}
                  aria-label="Subtítulo del banner"
                  placeholder="Subtítulo"
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[13px] text-slate-900 dark:text-white outline-none focus:border-[#5b5ce6]"
                />
              </div>
            )}

            <label className="flex items-center gap-3 pl-10 text-[11.5px] text-slate-500 dark:text-slate-400">
              <span className="w-16 shrink-0">Opacidad</span>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(layer.opacity * 100)}
                onChange={(e) => onUpdateLayer(layer.id, { opacity: Number(e.target.value) / 100 })}
                className="flex-1 h-1.5 rounded-full cursor-pointer accent-[#5b5ce6]"
              />
              <span className="w-9 text-right tabular-nums">{Math.round(layer.opacity * 100)}%</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};
