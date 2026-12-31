import test from 'node:test';
import assert from 'node:assert/strict';
import { createIdleLevels, mapSpectrumToBars, smoothLevels } from './audioAnalyzer.ts';

test('mapSpectrumToBars returns resting baseline on silence', () => {
  const silentBins = new Uint8Array(128).fill(0);
  const bars = mapSpectrumToBars(silentBins, 5);
  assert.equal(bars.length, 5);
  for (const b of bars) {
    assert.ok(b <= 0.1, `Expected baseline <= 0.1, got ${b}`);
  }
});

test('mapSpectrumToBars reacts strictly to real low- vs high-frequency energy', () => {
  const bassOnly = new Uint8Array(128).fill(0);
  bassOnly[1] = 240;
  bassOnly[2] = 220;
  const bars = mapSpectrumToBars(bassOnly, 4, 48000);
  assert.ok(bars[0] > bars[3], `Expected bass bar (${bars[0]}) > treble bar (${bars[3]})`);
  assert.ok(bars[0] > 0.7, `Expected strong bass bar, got ${bars[0]}`);
});

test('smoothLevels uses faster attack than release and preserves count', () => {
  const prev = createIdleLevels(4, 0.1);
  const rising = smoothLevels(prev, [1, 1, 1, 1], 0.6, 0.2);
  const falling = smoothLevels([1, 1, 1, 1], [0.1, 0.1, 0.1, 0.1], 0.6, 0.2);
  assert.ok(Math.abs(rising[0] - 0.64) < 0.01);
  assert.ok(Math.abs(falling[0] - 0.82) < 0.01);
});
