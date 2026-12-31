import { createIdleLevels, mapSpectrumToBars, smoothLevels } from './audioAnalyzer';

/**
 * Real-time Web Audio engine with a shared AnalyserNode (FFT) so EVERY equalizer bar
 * in the Dynamic Island, Control Center, Expanded Music Player, and bottom rayita
 * is strictly synchronized with the actual audio waveform (either the built-in rhythmic
 * multi-layer groove synth or a user-selected local MP3/WAV/M4A file).
 */
class SyncedAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private seqTimer: number | null = null;
  private step = 0;
  private activeChord: number[] = [220, 277.18, 329.63, 415.3];
  private isPlaying = false;
  private currentVolume = 0.24;

  // Optional real local audio file playback routed through the exact same AnalyserNode
  private audioEl: HTMLAudioElement | null = null;
  private mediaSrc: MediaElementAudioSourceNode | null = null;
  private objectUrl: string | null = null;
  private localTrackMeta: { title: string; artist: string; durationSec: number } | null = null;

  private lastBarsByCount = new Map<number, number[]>();
  private lastSampleTime = 0;
  private cachedRawBins: Uint8Array<ArrayBuffer> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.72;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public getLocalTrackMeta() {
    return this.localTrackMeta;
  }

  public getLocalCurrentTime(): number {
    return this.audioEl ? this.audioEl.currentTime : 0;
  }

  public seekLocal(sec: number) {
    if (this.audioEl && this.localTrackMeta) {
      this.audioEl.currentTime = Math.max(0, Math.min(this.localTrackMeta.durationSec, sec));
    }
  }

  public loadLocalAudioFile(
    file: File,
    volumePercent: number,
    onLoaded: (meta: { title: string; artist: string; durationSec: number }) => void
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    this.stopSequencer();
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }
    this.objectUrl = URL.createObjectURL(file);

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioEl.loop = true;
    }
    this.audioEl.src = this.objectUrl;

    if (!this.mediaSrc) {
      this.mediaSrc = ctx.createMediaElementSource(this.audioEl);
      this.mediaSrc.connect(this.masterGain);
    }

    const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const parts = cleanName.split(' - ');
    const artist = parts.length > 1 ? parts[0].trim() : 'Audio local';
    const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : cleanName || 'Mi canción';

    this.audioEl.onloadedmetadata = () => {
      const durationSec = Number.isFinite(this.audioEl?.duration)
        ? Math.max(1, Math.round(this.audioEl!.duration))
        : 180;
      this.localTrackMeta = { title, artist, durationSec };
      this.isPlaying = true;
      this.setVolume(volumePercent, true);
      this.audioEl?.play().catch(() => {});
      onLoaded(this.localTrackMeta);
    };
  }

  public clearLocalAudio() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.removeAttribute('src');
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.localTrackMeta = null;
  }

  public startChord(freqs: number[], volumePercent: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    this.activeChord = freqs.length > 0 ? freqs : [220, 277.18, 329.63, 415.3];
    this.isPlaying = true;
    this.currentVolume = Math.max(0, Math.min(1, volumePercent / 100)) * 0.28;
    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(this.currentVolume, ctx.currentTime, 0.08);

    // If user loaded a local audio file, play that directly through the AnalyserNode
    if (this.localTrackMeta && this.audioEl) {
      this.stopSequencer();
      this.audioEl.play().catch(() => {});
      return;
    }

    this.startSequencer();
  }

  private startSequencer() {
    this.stopSequencer();
    // 108 BPM eighth-note pulse (~278ms) creates real dynamic kick/bass/chord/hi-hat transients
    // so the FFT bars genuinely breathe and punch with the music.
    this.triggerBeatStep();
    this.seqTimer = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.triggerBeatStep();
    }, 278);
  }

  private stopSequencer() {
    if (this.seqTimer !== null) {
      window.clearInterval(this.seqTimer);
      this.seqTimer = null;
    }
  }

  private triggerBeatStep() {
    const ctx = this.ctx;
    const out = this.masterGain;
    if (!ctx || !out || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const idx = this.step % 16;
    const chord = this.activeChord;

    // 1) Soft rhythmic kick on 0, 4, 8, 12, 14 (drives bass FFT bands)
    if (idx % 4 === 0 || idx === 14) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 128 : 112, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      env.gain.setValueAtTime(0.45, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(env);
      env.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
    }

    // 2) Warm chord stab on bar changes & syncopated groove (drives mid FFT bands)
    if (idx === 0 || idx === 6 || idx === 10) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(idx === 0 ? 1400 : 980, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.55);
      filter.connect(out);

      for (let i = 0; i < Math.min(3, chord.length); i++) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(chord[i], now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.11, now + 0.025);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
        osc.connect(env);
        env.connect(filter);
        osc.start(now);
        osc.stop(now + 0.65);
      }
    }

    // 3) Melodic pluck note (drives upper-mid & presence FFT bands)
    if (idx % 2 === 0 || idx === 11 || idx === 15) {
      const noteFreq = chord[(idx + Math.floor(this.step / 16)) % chord.length] * (idx >= 8 ? 2 : 1);
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(noteFreq, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.09, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(env);
      env.connect(out);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    this.step++;
  }

  public setVolume(volumePercent: number, playing: boolean) {
    this.isPlaying = playing;
    if (!this.ctx || !this.masterGain) return;
    this.currentVolume = Math.max(0, Math.min(1, volumePercent / 100)) * 0.28;
    this.masterGain.gain.setTargetAtTime(playing ? this.currentVolume : 0, this.ctx.currentTime, 0.08);
    if (this.localTrackMeta && this.audioEl) {
      if (playing && this.audioEl.paused) {
        this.audioEl.play().catch(() => {});
      } else if (!playing && !this.audioEl.paused) {
        this.audioEl.pause();
      }
    }
  }

  public stop() {
    this.isPlaying = false;
    this.stopSequencer();
    if (this.audioEl && !this.audioEl.paused) {
      this.audioEl.pause();
    }
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.09);
  }

  /**
   * Returns real-time FFT-derived equalizer levels [0.08..1] synchronized to actual playback.
   * When paused or muted, levels smoothly decay to flat resting dots.
   */
  public getBarLevels(barCount: number): number[] {
    const prev = this.lastBarsByCount.get(barCount) ?? createIdleLevels(barCount, 0.12);

    if (!this.isPlaying || !this.analyser || !this.freqData || !this.ctx || this.ctx.state !== 'running') {
      const idle = createIdleLevels(barCount, 0.12);
      const decayed = smoothLevels(prev, idle, 0.25, 0.16);
      this.lastBarsByCount.set(barCount, decayed);
      return decayed;
    }

    const nowMs = performance.now();
    if (!this.cachedRawBins || nowMs - this.lastSampleTime > 12) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.cachedRawBins = this.freqData;
      this.lastSampleTime = nowMs;
    }

    const mapped = mapSpectrumToBars(this.cachedRawBins, barCount, this.ctx.sampleRate);
    const smoothed = smoothLevels(prev, mapped, 0.62, 0.24);
    this.lastBarsByCount.set(barCount, smoothed);
    return smoothed;
  }
}

export const ambientAudio = new SyncedAudioEngine();
