import React, { useState } from 'react';
import {
  BatteryCharging,
  Bell,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { LauncherState, NotificationItem } from '../lib/launcherTypes';
import { filterNotifications, formatSpanishDate, formatTimeClock } from '../lib/launcherLogic';

interface NotificationCenterProps {
  state: LauncherState;
  now: Date;
  onClose: () => void;
  onChangeFilter: (f: LauncherState['notificationFilter']) => void;
  onDismiss: (id: string) => void;
  onReply: (id: string, text: string) => void;
  onClearAll: () => void;
}

function getAppBadge(app: string): { icon: React.ReactNode; bg: string } {
  const lower = app.toLowerCase();
  if (lower.includes('mensaje')) {
    return {
      icon: <MessageCircle className="w-4 h-4 text-white" />,
      bg: 'linear-gradient(135deg, #22c55e, #15803d)',
    };
  }
  if (lower.includes('shizuku') || lower.includes('sistema')) {
    return {
      icon: <ShieldCheck className="w-4 h-4 text-white" />,
      bg: 'linear-gradient(135deg, #6366f1, #4338ca)',
    };
  }
  if (lower.includes('batería') || lower.includes('bateria')) {
    return {
      icon: <BatteryCharging className="w-4 h-4 text-white" />,
      bg: 'linear-gradient(135deg, #10b981, #047857)',
    };
  }
  return {
    icon: <Bell className="w-4 h-4 text-white" />,
    bg: 'linear-gradient(135deg, #f59e0b, #b45309)',
  };
}

/**
 * Left-side Liquid Glass Notification Center:
 * - Luminous translucent cards floating directly over softly blurred wallpaper
 * - Lock-screen-style editorial clock & date header
 * - Colored app avatars, crisp frosted pills, stacked deck feel, inline quick reply
 */
export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  state,
  now,
  onClose,
  onChangeFilter,
  onDismiss,
  onReply,
  onClearAll,
}) => {
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const visible = filterNotifications(state.notifications, state.notificationFilter);
  const dateText = formatSpanishDate(now);
  const timeText = formatTimeClock(now, false);
  const blurPx = Math.max(18, state.appearance.glassBlur);
  const isDark = state.appearance.theme === 'dark';

  const cardSurface: React.CSSProperties = {
    background: isDark
      ? 'linear-gradient(155deg, rgba(26,28,38,0.58), rgba(14,16,24,0.48))'
      : 'linear-gradient(155deg, rgba(255,255,255,0.34), rgba(255,255,255,0.16))',
    backdropFilter: `blur(${blurPx}px) saturate(185%)`,
    WebkitBackdropFilter: `blur(${blurPx}px) saturate(185%)`,
    border: '1px solid rgba(255,255,255,0.38)',
    boxShadow: 'inset 0 1px 0.5px rgba(255,255,255,0.6), 0 12px 26px rgba(0,0,0,0.18)',
  };

  const handleSubmitReply = (n: NotificationItem) => {
    if (!replyDraft.trim()) return;
    onReply(n.id, replyDraft);
    setReplyDraft('');
    setReplyOpenId(null);
  };

  return (
    <div
      data-testid="notification-center"
      className="absolute inset-0 z-30 flex flex-col px-3.5 pt-12 pb-14 text-white animate-panel-left"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 20% 10%, rgba(16,18,28,0.52), rgba(6,8,14,0.62))'
          : 'radial-gradient(circle at 20% 10%, rgba(255,255,255,0.12), rgba(16,14,20,0.28))',
        backdropFilter: `blur(${blurPx + 10}px) saturate(165%)`,
        WebkitBackdropFilter: `blur(${blurPx + 10}px) saturate(165%)`,
      }}
    >
      {/* Editorial Liquid Glass Clock & Date Header */}
      <div className="flex items-start justify-between gap-2 px-1 mb-3">
        <div>
          <div className="font-display text-[38px] font-bold leading-none tracking-tight tabular-nums drop-shadow-sm">
            {timeText}
          </div>
          <p className="text-[12.5px] font-medium text-white/90 mt-1 drop-shadow-sm">
            {dateText}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar centro de notificaciones"
          className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/32 border border-white/32 flex items-center justify-center shrink-0 cursor-pointer transition-colors mt-1"
          style={{ backdropFilter: 'blur(12px)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Frosted Segmented Filters + Clear */}
      <div className="flex items-center justify-between gap-2 mb-3 px-0.5">
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-full border border-white/26"
          style={{
            background: 'rgba(15,17,24,0.24)',
            backdropFilter: 'blur(14px)',
          }}
        >
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'mensajes', label: 'Mensajes' },
              { id: 'sistema', label: 'Sistema' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeFilter(tab.id)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                state.notificationFilter === tab.id
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {state.notifications.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="h-7 px-2.5 rounded-full bg-white/18 hover:bg-white/30 border border-white/25 text-[10.5px] font-medium text-white flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors"
            style={{ backdropFilter: 'blur(12px)' }}
          >
            <Trash2 className="w-3 h-3" />
            <span>Limpiar</span>
          </button>
        )}
      </div>

      {/* Floating Frosted Glass Notification Cards */}
      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2.5 pb-4">
        {visible.length === 0 ? (
          <div
            style={cardSurface}
            className="my-auto rounded-[28px] p-6 flex flex-col items-center justify-center text-center"
          >
            <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center mb-2.5">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <p className="text-[14px] font-semibold text-white">Sin notificaciones</p>
            <p className="text-[11.5px] text-white/80 mt-0.5">
              Todo está limpio y al día.
            </p>
          </div>
        ) : (
          visible.map((n, index) => {
            const badge = getAppBadge(n.app);
            const showStackedLayer = index === 0 && visible.length > 1;
            return (
              <div key={n.id} className="relative">
                {/* Subtle stacked card edge peeking underneath first notification */}
                {showStackedLayer && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-1.5 h-5 rounded-b-[20px] border border-white/22 pointer-events-none"
                    style={{
                      background: 'rgba(255,255,255,0.14)',
                      backdropFilter: 'blur(12px)',
                    }}
                  />
                )}

                <div
                  style={cardSurface}
                  className="relative rounded-[24px] p-3 flex items-start gap-2.5 text-white transition-transform duration-150"
                >
                  {/* App Icon Badge */}
                  <span
                    className="w-9 h-9 rounded-[12px] shrink-0 flex items-center justify-center shadow-sm mt-0.5"
                    style={{ background: badge.bg }}
                  >
                    {badge.icon}
                  </span>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold leading-tight truncate drop-shadow-sm">
                        {n.title}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-white/80 tabular-nums">{n.time}</span>
                        <button
                          type="button"
                          onClick={() => onDismiss(n.id)}
                          aria-label={`Descartar notificación de ${n.title}`}
                          className="w-5 h-5 rounded-full bg-white/14 hover:bg-white/28 flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="text-[10px] text-white/75 font-medium -mt-0.5 mb-0.5">
                      {n.app}
                    </div>

                    <p className="text-[11.5px] text-white/92 leading-snug">{n.body}</p>

                    {n.replies && n.replies.length > 0 && (
                      <div className="mt-2 pt-1.5 border-t border-white/20 flex flex-col gap-1">
                        {n.replies.map((r, i) => (
                          <div key={i} className="text-[10.5px] font-medium text-emerald-100">
                            Tú: {r}
                          </div>
                        ))}
                      </div>
                    )}

                    {n.canReply && (
                      <div className="mt-2">
                        {replyOpenId === n.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={replyDraft}
                              onChange={(e) => setReplyDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSubmitReply(n);
                              }}
                              placeholder="Responder…"
                              aria-label={`Responder a ${n.title}`}
                              className="flex-1 h-7 rounded-full bg-black/26 border border-white/24 px-2.5 text-[11px] text-white placeholder:text-white/65 outline-none min-w-0"
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitReply(n)}
                              aria-label="Enviar respuesta"
                              className="w-7 h-7 rounded-full bg-white text-neutral-900 flex items-center justify-center shrink-0 cursor-pointer shadow-sm"
                            >
                              <Send className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReplyOpenId(n.id)}
                            className="h-6 px-2.5 rounded-full bg-white/18 hover:bg-white/30 text-[10.5px] font-medium text-white transition-colors cursor-pointer"
                          >
                            Responder
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
