import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultLauncherState, DEFAULT_APPS } from './launcherData';
import {
  applyControlToggle,
  buildSvgMarkup,
  cycleCapsuleContent,
  cycleFaceIdIcon,
  dismissNotification,
  filterApps,
  formatSpanishDate,
  moveSvgLayer,
  reorderTiles,
  replyToNotification,
  resolveMusicDockAfterSwipe,
  toggleTileVisibility,
} from './launcherLogic';

test('Shizuku direct mode toggles mobile data immediately without opening Settings', () => {
  const state = createDefaultLauncherState();
  assert.equal(state.toggles.mobileData, true);
  assert.equal(state.appearance.shizukuEnabled, true);

  const next = applyControlToggle(state, 'mobileData', new Date('2026-12-30T12:00:00Z'));
  assert.equal(next.toggles.mobileData, false);
  assert.equal(next.settingsRedirectNotice, null);
  assert.equal(next.shizukuLogs[0].command, 'svc data disable');
  assert.equal(next.shizukuLogs[0].mode, 'shizuku');
});

test('Settings fallback mode triggers redirect notice when Shizuku is disabled', () => {
  const base = createDefaultLauncherState();
  const withoutShizuku = {
    ...base,
    appearance: { ...base.appearance, shizukuEnabled: false },
  };
  const next = applyControlToggle(withoutShizuku, 'mobileData', new Date('2026-12-30T12:00:00Z'));
  assert.equal(next.toggles.mobileData, true);
  assert.ok(next.settingsRedirectNotice !== null);
  assert.equal(next.shizukuLogs[0].mode, 'settings-fallback');
});

test('Turning on airplane mode disables mobile data, Wi-Fi, and Bluetooth', () => {
  const state = createDefaultLauncherState();
  const next = applyControlToggle(state, 'airplane', new Date('2026-12-30T12:00:00Z'));
  assert.equal(next.toggles.airplane, true);
  assert.equal(next.toggles.mobileData, false);
  assert.equal(next.toggles.wifi, false);
  assert.equal(next.toggles.bluetooth, false);
});

test('Dark mode toggle syncs glass theme and icon style', () => {
  const state = createDefaultLauncherState();
  const next = applyControlToggle(state, 'darkMode');
  assert.equal(next.toggles.darkMode, true);
  assert.equal(next.appearance.theme, 'dark');
  assert.equal(next.appearance.iconStyle, 'dark-glass');
});

test('Swiping music down minimizes to bottom rayita bar and up expands it', () => {
  assert.equal(resolveMusicDockAfterSwipe('expanded', 60), 'bar');
  assert.equal(resolveMusicDockAfterSwipe('bar', -60), 'expanded');
  assert.equal(resolveMusicDockAfterSwipe('expanded', 10), 'expanded');
});

test('Control Center tiles reorder cleanly and preserve minimum visible count', () => {
  const state = createDefaultLauncherState();
  const moved = reorderTiles(state.tiles, 'wifi', 'up');
  assert.equal(moved[0].id, 'wifi');
  assert.equal(moved[1].id, 'mobileData');

  let pruned = state.tiles;
  for (const tile of state.tiles) {
    pruned = toggleTileVisibility(pruned, tile.id);
  }
  assert.ok(pruned.filter((t) => t.visible).length >= 2);
});

test('Notifications dismiss and store quick replies', () => {
  const state = createDefaultLauncherState();
  const afterDismiss = dismissNotification(state.notifications, 'n-1');
  assert.equal(afterDismiss.length, state.notifications.length - 1);

  const afterReply = replyToNotification(state.notifications, 'n-1', 'Sí, se ve increíble');
  const target = afterReply.find((n) => n.id === 'n-1');
  assert.equal(target?.read, true);
  assert.deepEqual(target?.replies, ['Sí, se ve increíble']);
});

test('App search filters by name and category', () => {
  assert.ok(filterApps(DEFAULT_APPS, 'reloj').some((a) => a.id === 'clock'));
  assert.ok(filterApps(DEFAULT_APPS, 'fotos').length >= 2);
});

test('SVG layers reorder and escape user text cleanly', () => {
  const state = createDefaultLauncherState();
  const reordered = moveSvgLayer(state.svgLayers, 'l-text', 'up');
  const idx = reordered.findIndex((l) => l.id === 'l-text');
  assert.equal(idx, state.svgLayers.length - 2);

  const modified = state.svgLayers.map((l) =>
    l.id === 'l-text' ? { ...l, text: 'Mi <Banner> & Cristal' } : l
  );
  const svg = buildSvgMarkup(modified);
  assert.ok(svg.includes('Mi &lt;Banner&gt; &amp; Cristal'));
  assert.ok(svg.includes('preserveAspectRatio="xMidYMid slice"'));
  assert.ok(!svg.includes('<Banner>'));
});

test('formatSpanishDate capitalizes only the first letter', () => {
  const label = formatSpanishDate(new Date('2026-12-31T12:00:00Z'));
  assert.ok(label.startsWith(label[0].toUpperCase()));
  assert.ok(label.includes(' de '));
});

test('Lock Screen super capsule and Face ID icon cycle cleanly', () => {
  assert.equal(cycleCapsuleContent('music'), 'battery');
  assert.equal(cycleCapsuleContent('battery'), 'weather');
  assert.equal(cycleCapsuleContent('notifications'), 'music');
  assert.equal(cycleFaceIdIcon('lock'), 'smile');
  assert.equal(cycleFaceIdIcon('wave'), 'lock');
});
