import {
  AppItem,
  ControlTileConfig,
  ControlTileId,
  LauncherState,
  MusicDockMode,
  NotificationItem,
  SvgLayerItem,
} from './launcherTypes';
import { createDefaultLauncherState } from './launcherData';

export function formatTimeClock(date: Date, showSeconds = false): string {
  const h = date.getHours();
  const m = String(date.getMinutes()).padStart(2, '0');
  if (showSeconds) {
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }
  return `${h}:${m}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function formatLogTimestamp(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function getSortedTiles(tiles: ControlTileConfig[]): ControlTileConfig[] {
  return [...tiles].sort((a, b) => a.order - b.order);
}

export function reorderTiles(
  tiles: ControlTileConfig[],
  tileId: ControlTileId,
  direction: 'up' | 'down'
): ControlTileConfig[] {
  const sorted = getSortedTiles(tiles);
  const idx = sorted.findIndex((t) => t.id === tileId);
  if (idx === -1) return tiles;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= sorted.length) return tiles;
  const next = [...sorted];
  const [moved] = next.splice(idx, 1);
  next.splice(targetIdx, 0, moved);
  return next.map((item, i) => ({ ...item, order: i }));
}

export function toggleTileVisibility(
  tiles: ControlTileConfig[],
  tileId: ControlTileId
): ControlTileConfig[] {
  const visibleCount = tiles.filter((t) => t.visible).length;
  return tiles.map((t) => {
    if (t.id !== tileId) return t;
    // Keep at least 2 visible tiles so the Control Center is never empty
    if (t.visible && visibleCount <= 2) return t;
    return { ...t, visible: !t.visible };
  });
}

export function toggleTileSize(
  tiles: ControlTileConfig[],
  tileId: ControlTileId
): ControlTileConfig[] {
  return tiles.map((t) =>
    t.id === tileId ? { ...t, size: t.size === '2x1' ? '1x1' : '2x1' } : t
  );
}

export function applyControlToggle(
  state: LauncherState,
  tileId: ControlTileId,
  now: Date = new Date()
): LauncherState {
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile) return state;

  const canDirectToggle =
    !tile.requiresPrivilege ||
    (state.appearance.shizukuEnabled && state.appearance.shizukuPermissionGranted);

  if (!canDirectToggle) {
    const entry = {
      id: `log-${now.getTime()}-${tileId}`,
      timestamp: formatLogTimestamp(now),
      tileId,
      label: tile.label,
      command: `am start -a android.settings.${tileId === 'mobileData' ? 'DATA_ROAMING_SETTINGS' : 'WIRELESS_SETTINGS'}`,
      mode: 'settings-fallback' as const,
      result: 'Redirigido a Ajustes (Shizuku inactivo)',
    };
    return {
      ...state,
      settingsRedirectNotice: {
        tileLabel: tile.label,
        reason: 'Sin Shizuku activo, Android obliga a abrir Ajustes para cambiar este control.',
      },
      shizukuLogs: [entry, ...state.shizukuLogs].slice(0, 12),
    };
  }

  const nextValue = !state.toggles[tileId];
  const nextToggles = { ...state.toggles, [tileId]: nextValue };

  // Turning airplane mode ON disables mobileData, wifi, and bluetooth directly
  if (tileId === 'airplane' && nextValue) {
    nextToggles.mobileData = false;
    nextToggles.wifi = false;
    nextToggles.bluetooth = false;
  }
  // Turning mobileData or wifi ON clears airplane mode automatically
  if ((tileId === 'mobileData' || tileId === 'wifi') && nextValue && nextToggles.airplane) {
    nextToggles.airplane = false;
  }

  const command = nextValue ? tile.shizukuCommandOn : tile.shizukuCommandOff;
  const entry = {
    id: `log-${now.getTime()}-${tileId}`,
    timestamp: formatLogTimestamp(now),
    tileId,
    label: tile.label,
    command,
    mode: 'shizuku' as const,
    result: nextValue ? `Activado: ${tile.activeLabel}` : `Desactivado`,
  };

  const nextAppearance =
    tileId === 'darkMode'
      ? {
          ...state.appearance,
          theme: nextValue ? ('dark' as const) : ('light' as const),
          iconStyle: nextValue ? ('dark-glass' as const) : ('glass' as const),
        }
      : state.appearance;

  return {
    ...state,
    toggles: nextToggles,
    appearance: nextAppearance,
    settingsRedirectNotice: null,
    shizukuLogs: [entry, ...state.shizukuLogs].slice(0, 12),
  };
}

export function resolveMusicDockAfterSwipe(
  current: MusicDockMode,
  deltaY: number,
  threshold = 42
): MusicDockMode {
  if (deltaY >= threshold) {
    if (current === 'expanded') return 'bar';
    return 'bar';
  }
  if (deltaY <= -threshold) {
    if (current === 'bar') return 'expanded';
    if (current === 'hidden') return 'bar';
  }
  return current;
}

export function filterNotifications(
  notifications: NotificationItem[],
  filter: LauncherState['notificationFilter']
): NotificationItem[] {
  if (filter === 'todas') return notifications;
  return notifications.filter((n) => n.category === filter);
}

export function dismissNotification(
  notifications: NotificationItem[],
  id: string
): NotificationItem[] {
  return notifications.filter((n) => n.id !== id);
}

export function replyToNotification(
  notifications: NotificationItem[],
  id: string,
  text: string
): NotificationItem[] {
  const clean = text.trim();
  if (!clean) return notifications;
  return notifications.map((n) =>
    n.id === id
      ? { ...n, read: true, replies: [...(n.replies ?? []), clean] }
      : n
  );
}

export function filterApps(apps: AppItem[], query: string): AppItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return apps;
  return apps.filter(
    (app) =>
      app.name.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q)
  );
}

export function moveSvgLayer(
  layers: SvgLayerItem[],
  layerId: string,
  direction: 'up' | 'down'
): SvgLayerItem[] {
  const idx = layers.findIndex((l) => l.id === layerId);
  if (idx === -1) return layers;
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= layers.length) return layers;
  const copy = [...layers];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item);
  return copy;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function formatSpanishDate(date: Date): string {
  const formatted = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function buildSvgMarkup(layers: SvgLayerItem[], viewBox = '0 0 360 156'): string {
  const body = layers
    .filter((l) => l.visible)
    .map((layer) => {
      const op = Math.max(0, Math.min(1, layer.opacity)).toFixed(2);
      const y = layer.yOffset ?? 0;
      const safeId = escapeXml(layer.id);
      const safeName = escapeXml(layer.name);
      const safeFill = escapeXml(layer.fill);

      if (layer.kind === 'background') {
        return `<g id="${safeId}" data-layer-name="${safeName}">
          <rect x="0" y="0" width="360" height="156" fill="${safeFill}" opacity="${op}" />
        </g>`;
      }
      if (layer.kind === 'orb') {
        return `<g id="${safeId}" data-layer-name="${safeName}" transform="translate(0, ${y})">
          <circle cx="290" cy="40" r="96" fill="${safeFill}" opacity="${op}" />
          <circle cx="70" cy="138" r="70" fill="${safeFill}" opacity="${(Number(op) * 0.45).toFixed(2)}" />
        </g>`;
      }
      if (layer.kind === 'ribbon') {
        return `<g id="${safeId}" data-layer-name="${safeName}" transform="translate(0, ${y})">
          <path d="M-24 118 C 68 42, 160 162, 248 82 C 296 40, 336 68, 392 36 L 392 178 L -24 178 Z" fill="${safeFill}" opacity="${op}" />
        </g>`;
      }
      if (layer.kind === 'badge') {
        return `<g id="${safeId}" data-layer-name="${safeName}" transform="translate(0, ${y})">
          <rect x="20" y="20" width="64" height="6" rx="3" fill="${safeFill}" opacity="${op}" />
          <circle cx="322" cy="34" r="14" fill="none" stroke="${safeFill}" stroke-width="2" opacity="${op}" />
        </g>`;
      }
      const title = escapeXml(layer.text ?? 'Mega Glass');
      const subtitle = escapeXml(layer.subtitle ?? '');
      return `<g id="${safeId}" data-layer-name="${safeName}" transform="translate(0, ${y})">
        <text x="22" y="88" font-family="Plus Jakarta Sans, sans-serif" font-size="30" font-weight="700" fill="${safeFill}" opacity="${op}">${title}</text>
        <text x="22" y="116" font-family="DM Sans, sans-serif" font-size="14" font-weight="500" fill="${safeFill}" opacity="${(Number(op) * 0.82).toFixed(2)}">${subtitle}</text>
      </g>`;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" role="img" aria-label="Banner de capas SVG">
  ${body}
</svg>`;
}

const CAPSULE_ORDER: LauncherState['lockConfig']['capsuleContent'][] = [
  'music',
  'battery',
  'weather',
  'notifications',
];

const FACE_ID_ORDER: LauncherState['lockConfig']['faceIdIcon'][] = [
  'lock',
  'smile',
  'cool',
  'cat',
  'heart',
  'wave',
];

export function cycleCapsuleContent(
  current: LauncherState['lockConfig']['capsuleContent']
): LauncherState['lockConfig']['capsuleContent'] {
  const idx = CAPSULE_ORDER.indexOf(current);
  return CAPSULE_ORDER[(idx + 1) % CAPSULE_ORDER.length];
}

export function cycleFaceIdIcon(
  current: LauncherState['lockConfig']['faceIdIcon']
): LauncherState['lockConfig']['faceIdIcon'] {
  const idx = FACE_ID_ORDER.indexOf(current);
  return FACE_ID_ORDER[(idx + 1) % FACE_ID_ORDER.length];
}

export function hydrateLauncherState(raw: string | null): LauncherState {
  const base = createDefaultLauncherState();
  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<LauncherState>;
    return {
      ...base,
      ...parsed,
      toggles: { ...base.toggles, ...(parsed.toggles ?? {}) },
      music: { ...base.music, ...(parsed.music ?? {}) },
      appearance: { ...base.appearance, ...(parsed.appearance ?? {}) },
      lockConfig: { ...base.lockConfig, ...(parsed.lockConfig ?? {}) },
      tiles: Array.isArray(parsed.tiles) && parsed.tiles.length > 0 ? parsed.tiles : base.tiles,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      banners: Array.isArray(parsed.banners) && parsed.banners.length > 0 ? parsed.banners : base.banners,
      svgLayers: Array.isArray(parsed.svgLayers) && parsed.svgLayers.length > 0 ? parsed.svgLayers : base.svgLayers,
      shizukuLogs: Array.isArray(parsed.shizukuLogs) ? parsed.shizukuLogs.slice(0, 12) : base.shizukuLogs,
      activePanel: 'none',
      settingsRedirectNotice: null,
      openFolderId: null,
      activeAppNotice: null,
    };
  } catch {
    return base;
  }
}
