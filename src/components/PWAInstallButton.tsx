import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => {
          if (isInstallable) {
            void install();
          } else {
            setShowGuide(true);
          }
        }}
        className="h-9 px-3.5 rounded-xl border border-slate-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-slate-50 dark:hover:bg-neutral-800 text-slate-800 dark:text-slate-100 text-[13px] font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Instalar en tu teléfono o ver guía para compilar APK editable"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar app</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Instalar Mega Glass Launcher"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 p-5 shadow-2xl text-slate-900 dark:text-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#5b5ce6]/12 text-[#5b5ce6] flex items-center justify-center shrink-0">
                    <Smartphone className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold">Instalar en tu teléfono</h2>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400">
                      App instalable hoy y base editable para APK Android
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Cerrar guía de instalación"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-neutral-800 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                {isIOS ? (
                  <div className="rounded-xl bg-slate-50 dark:bg-neutral-800/70 p-3">
                    <p className="font-semibold text-slate-900 dark:text-white mb-1">
                      En iPhone / iPad (Safari):
                    </p>
                    <p>
                      1. Pulsa el botón <strong>Compartir</strong> en Safari.
                      <br />
                      2. Elige <strong>Añadir a pantalla de inicio</strong>.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 dark:bg-neutral-800/70 p-3">
                    <p className="font-semibold text-slate-900 dark:text-white mb-1">
                      Instalar ya en Android (Chrome):
                    </p>
                    <p>
                      1. Abre esta página en Chrome desde tu móvil.
                      <br />
                      2. Pulsa el menú <strong>⋮</strong> y selecciona{' '}
                      <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-[#5b5ce6]/25 bg-[#5b5ce6]/6 p-3">
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">
                    Generar APK editable y seguir mejorándola:
                  </p>
                  <p>
                    Exporta el proyecto a <strong>GitHub</strong>. Ya incluye{' '}
                    <code className="text-[12px] font-mono">capacitor.config.ts</code> y un flujo
                    automático en GitHub Actions que compila tu <strong>.apk</strong> descargable en
                    cada cambio que subas.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-4 w-full h-10 rounded-xl bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[13px] font-medium transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
