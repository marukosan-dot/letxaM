/**
 * Pure FFT spectrum mapping utilities for real-time audio-synced equalizer bars.
 * Zero Math.random(): every bar height is deterministically derived from real frequency bins.
 */

export function createIdleLevels(barCount: number, baseline = 0.14): number[] {
  return Array.from({ length: Math.max(1, barCount) }, () => baseline);
}

/**
 * Groups linear FFT frequency bins into perceptually spaced musical bands
 * (bass -> low-mid -> mid -> presence -> treble) and returns normalized [0.1..1] levels.
 */
export function mapSpectrumToBars(
  bins: ArrayLike<number>,
  barCount: number,
  sampleRate = 48000
): number[] {
  const count = Math.max(1, barCount);
  if (!bins || bins.length === 0) return createIdleLevels(count, 0.1);

  const nyquist = sampleRate / 2;
  const minHz = 55;
  const maxHz = Math.min(nyquist * 0.82, 9500);
  const logMin = Math.log10(minHz);
  const logMax = Math.log10(maxHz);
  const out: number[] = [];

  for (let i = 0; i < count; i++) {
    // Symmetric spectrum layout for crisp centered island bars (or left->right bass->treble)
    const t0 = i / count;
    const t1 = (i + 1) / count;
    const f0 = Math.pow(10, logMin + t0 * (logMax - logMin));
    const f1 = Math.pow(10, logMin + t1 * (logMax - logMin));

    const b0 = Math.max(0, Math.min(bins.length - 1, Math.floor((f0 / nyquist) * bins.length)));
    const b1 = Math.max(b0, Math.min(bins.length - 1, Math.ceil((f1 / nyquist) * bins.length)));

    let sum = 0;
    let peak = 0;
    let n = 0;
    for (let b = b0; b <= b1; b++) {
      const val = (bins[b] ?? 0) / 255;
      sum += val;
      if (val > peak) peak = val;
      n++;
    }
    const avg = n > 0 ? sum / n : 0;
    // Slight blend of peak and average gives crisp rhythmic punch without harsh jitter
    const raw = Math.max(0, Math.min(1, avg * 0.65 + peak * 0.35));
    // Boost gentle high-frequency energy slightly for balanced bars
    const tilt = 1 + t0 * 0.28;
    const curved = Math.pow(Math.min(1, raw * tilt), 0.85);
    out.push(Number(Math.max(0.08, Math.min(1, curved)).toFixed(4)));
  }

  return out;
}

/**
 * Asymmetric attack/release smoothing so beats hit sharply and decay smoothly like iOS.
 */
export function smoothLevels(
  prev: number[],
  next: number[],
  attack = 0.58,
  release = 0.22
): number[] {
  return next.map((target, i) => {
    const current = prev[i] ?? 0.08;
    const coeff = target > current ? attack : release;
    const value = current + (target - current) * coeff;
    return Number(Math.max(0.08, Math.min(1, value)).toFixed(4));
  });
}
