import React, { useState } from 'react';
import { Check, Layers, Lock, Moon, Sparkles } from 'lucide-react';

interface OnboardingModalProps {
  onComplete: (setDefault: boolean) => void;
}

const SLIDES = [
  {
    title: 'Efectos de cristal',
    body: 'Disfruta de un efecto de cristal real y fluido, y personaliza la interfaz a tu estilo con opciones directas.',
    icon: Sparkles,
    previewBg: 'linear-gradient(180deg, #252267 0%, #9a3412 62%, #f59e0b 100%)',
    accent: '#5b5ce6',
  },
  {
    title: 'Efecto de profundidad',
    body: 'El reloj y los widgets se integran detrás del relieve principal de tu pantalla de bloqueo e inicio.',
    icon: Layers,
    previewBg: 'linear-gradient(180deg, #1e1b4b 0%, #4f46e5 45%, #d97706 100%)',
    accent: '#5b5ce6',
  },
  {
    title: 'Modo oscuro elegante',
    body: 'Una interfaz oscura con iconos translúcidos de cristal, notificaciones a la izquierda y control a la derecha.',
    icon: Moon,
    previewBg: 'linear-gradient(135deg, #090b10 0%, #1f2937 52%, #475569 100%)',
    accent: '#5b5ce6',
  },
  {
    title: 'Biblioteca de apps personalizada',
    body: 'Organiza tus apps en carpetas grandes 2×2, busca al instante y envía la música a la rayita inferior.',
    icon: Layers,
    previewBg: 'linear-gradient(135deg, #3b1d11 0%, #935132 55%, #e2a36b 100%)',
    accent: '#5b5ce6',
  },
  {
    title: 'Establecer como predeterminado',
    body: 'Haz que Mega Glass Launcher sea tu pantalla de inicio predeterminada y activa el control directo estilo Shizuku.',
    icon: Lock,
    previewBg: 'linear-gradient(135deg, #252267 0%, #5b5ce6 50%, #c97b42 100%)',
    accent: '#5b5ce6',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedLauncher, setSelectedLauncher] = useState<'system' | 'mega'>('mega');

  const slide = SLIDES[step];
  const Icon = slide.icon;

  return (
    <div
      data-testid="onboarding-screen"
      className="fixed inset-0 z-50 bg-slate-50 dark:bg-neutral-950 flex flex-col items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-[440px] flex flex-col items-center text-center">
        {/* Phone Preview Card matching uploaded video frames 0:00-0:12 */}
        <div
          className="relative w-[224px] h-[420px] rounded-[38px] p-2.5 shadow-2xl border-[6px] border-neutral-900 overflow-hidden mb-6"
          style={{ background: slide.previewBg }}
        >
          {/* Mini Dynamic Island */}
          <div className="mx-auto w-[72px] h-[18px] rounded-full bg-black mb-3 flex items-center justify-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300/90" />
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-700" />
          </div>

          {step === 0 && (
            <div className="flex flex-col h-[360px] justify-between text-white">
              <div>
                <div className="text-[28px] font-bold tracking-tight tabular-nums leading-none mt-1">
                  9:41
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-[16px] bg-white/22 backdrop-blur-md border border-white/30 p-2 text-left">
                    <div className="text-[18px] font-bold tabular-nums">21°</div>
                    <div className="text-[9px] text-white/80">Tiempo</div>
                  </div>
                  <div className="rounded-[16px] bg-white/22 backdrop-blur-md border border-white/30 p-2 text-left">
                    <div className="text-[16px] font-bold tabular-nums">1:44</div>
                    <div className="text-[9px] text-white/80">Reloj mundial</div>
                  </div>
                </div>
              </div>
              <div className="rounded-[20px] bg-white/24 backdrop-blur-md border border-white/35 p-2 flex items-center justify-between gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-9 h-9 rounded-[11px] bg-white/35 border border-white/45" />
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col h-[360px] justify-between text-white">
              <div className="mt-2">
                <div className="text-[10px] uppercase tracking-wider text-white/75">Miércoles</div>
                <div className="text-[46px] font-bold leading-none tabular-nums">11:44</div>
                <div className="mt-3 rounded-[16px] bg-white/20 backdrop-blur-md border border-white/25 p-2.5 text-left">
                  <div className="text-[11px] font-semibold">Batería 89%</div>
                  <div className="text-[9px] text-white/80 mt-0.5">Recuerdos · Un día como hoy</div>
                </div>
              </div>
              <div className="mx-auto w-20 h-1 rounded-full bg-white/80 mb-1" />
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col h-[360px] justify-between text-white">
              <div className="grid grid-cols-4 gap-2 mt-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-10 rounded-[12px] bg-black/45 border border-white/20 backdrop-blur-md"
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[9.5px] font-medium">
                <div className="rounded-[14px] bg-white/12 border border-white/20 py-2">
                  ← Notificaciones
                </div>
                <div className="rounded-[14px] bg-indigo-500/70 border border-white/25 py-2">
                  Control Shizuku →
                </div>
              </div>
              <div className="rounded-[20px] bg-black/45 border border-white/20 p-2 flex items-center justify-between gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="w-9 h-9 rounded-[11px] bg-white/15 border border-white/25" />
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-2 gap-2 mt-2 text-white">
              {['Sugerencias', 'Juegos', 'Audio', 'Video'].map((label) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div className="w-full rounded-[16px] bg-white/20 border border-white/30 p-2 grid grid-cols-2 gap-1.5 backdrop-blur-md">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-6 rounded-[7px] bg-white/38 border border-white/40" />
                    ))}
                  </div>
                  <span className="text-[9.5px]">{label}</span>
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col h-[360px] items-center justify-center text-white px-2">
              <div className="w-16 h-16 rounded-[20px] bg-white/22 border border-white/40 backdrop-blur-md flex items-center justify-center shadow-lg">
                <Icon className="w-8 h-8" />
              </div>
              <div className="mt-3 text-[13px] font-semibold">Mega Glass Launcher</div>
              <div className="text-[10px] text-white/80 mt-1">
                Control directo Shizuku y barra musical inferior listos.
              </div>
              <div className="mt-3 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center border-2 border-white">
                <Check className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>

        <h1 className="font-display text-[24px] font-bold text-slate-900 dark:text-white tracking-tight text-balance">
          {slide.title}
        </h1>
        <p className="text-[14px] text-slate-600 dark:text-slate-300 mt-2 max-w-[360px] leading-relaxed">
          {slide.body}
        </p>

        {/* Pagination Dots */}
        <div className="flex items-center gap-2 my-5" role="tablist" aria-label="Pasos de introducción">
          {SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={idx === step}
              aria-label={`Ir al paso ${idx + 1}: ${s.title}`}
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === step ? 'w-6 bg-[#5b5ce6]' : 'w-2 bg-slate-300 dark:bg-neutral-700'
              }`}
            />
          ))}
        </div>

        {step < SLIDES.length - 1 ? (
          <div className="w-full flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="w-full h-12 rounded-2xl bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              Siguiente
            </button>
            <button
              type="button"
              onClick={() => onComplete(true)}
              className="text-[13px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white py-2 cursor-pointer"
            >
              Ir directo al launcher
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="w-full h-12 rounded-2xl bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              Establecer como launcher predeterminado
            </button>
            <button
              type="button"
              onClick={() => onComplete(false)}
              className="text-[13px] font-medium text-[#5b5ce6] hover:underline py-2 cursor-pointer"
            >
              Más tarde
            </button>
          </div>
        )}
      </div>

      {/* Default Launcher System Dialog matching video frames 0:13–0:15 */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="default-picker-title"
            className="w-full max-w-[360px] rounded-[28px] bg-[#2a2b31] text-white p-5 shadow-2xl border border-white/10"
          >
            <h2 id="default-picker-title" className="text-[16px] font-semibold leading-snug text-center">
              ¿Quieres establecer Mega Glass Launcher como tu app de inicio predeterminada?
            </h2>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedLauncher('system')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-left cursor-pointer"
              >
                <div>
                  <div className="text-[14px] font-medium">Inicio del sistema</div>
                  <div className="text-[11px] text-white/60">App predeterminada actualmente</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedLauncher === 'system' ? 'border-[#5b5ce6]' : 'border-white/40'
                  }`}
                >
                  {selectedLauncher === 'system' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5b5ce6]" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedLauncher('mega')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-left cursor-pointer"
              >
                <div>
                  <div className="text-[14px] font-medium">Mega Glass Launcher</div>
                  <div className="text-[11px] text-white/65">
                    {selectedLauncher === 'mega' ? 'Seleccionada · Control Shizuku listo' : 'Efectos de cristal'}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedLauncher === 'mega' ? 'border-[#5b5ce6]' : 'border-white/40'
                  }`}
                >
                  {selectedLauncher === 'mega' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5b5ce6]" />
                  )}
                </span>
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickerOpen(false);
                  onComplete(selectedLauncher === 'mega');
                }}
                className="w-full h-11 rounded-full bg-[#5b5ce6] hover:bg-[#4d4ed6] text-white text-[13px] font-semibold tracking-wide cursor-pointer"
              >
                HACER PREDETERMINADA
              </button>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="w-full h-10 rounded-full text-[13px] font-medium text-white/75 hover:text-white cursor-pointer"
              >
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
