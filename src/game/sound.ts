import { PowerUpType } from './types';

const MUTE_STORAGE_KEY = 'prism_breaker_muted_v1';

const PENTATONIC_RATIOS = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245, 2.52, 2.997];

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem(MUTE_STORAGE_KEY);
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage failures
    }
  }

  public toggleMuted(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    freqEnd?: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined && freqEnd !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public playPaddleHit(offsetNorm: number): void {
    const baseFreq = 260 + Math.abs(offsetNorm) * 140;
    this.playTone(baseFreq, 0.09, 'triangle', 0.14, baseFreq * 1.25);
  }

  public playWallHit(): void {
    this.playTone(170, 0.055, 'sine', 0.07, 130);
  }

  public playBrickHit(armored: boolean): void {
    if (armored) {
      this.playTone(540, 0.07, 'square', 0.07, 320);
    } else {
      this.playTone(360, 0.06, 'triangle', 0.08, 420);
    }
  }

  public playBrickBreak(combo: number, explosive: boolean): void {
    const idx = Math.min(combo, PENTATONIC_RATIOS.length - 1);
    const freq = 330 * PENTATONIC_RATIOS[idx];
    this.playTone(freq, 0.12, 'sawtooth', 0.08, freq * 1.4);

    if (explosive) {
      this.playTone(140, 0.28, 'sawtooth', 0.16, 42);
      this.playTone(95, 0.3, 'square', 0.12, 30, 0.02);
    }
  }

  public playLaserFire(): void {
    this.playTone(1100, 0.085, 'sawtooth', 0.055, 240);
  }

  public playPowerUp(type: PowerUpType): void {
    if (type === 'MULTIBALL') {
      this.playTone(440, 0.08, 'triangle', 0.11, 554, 0);
      this.playTone(554, 0.08, 'triangle', 0.11, 659, 0.06);
      this.playTone(659, 0.14, 'triangle', 0.12, 880, 0.12);
    } else if (type === 'SHIELD') {
      this.playTone(392, 0.1, 'sine', 0.12, 523, 0);
      this.playTone(523, 0.16, 'sine', 0.14, 784, 0.08);
    } else {
      this.playTone(523, 0.09, 'square', 0.07, 784, 0);
      this.playTone(784, 0.14, 'triangle', 0.1, 1046, 0.07);
    }
  }

  public playBossWarning(): void {
    this.playTone(190, 0.18, 'sawtooth', 0.12, 130, 0);
    this.playTone(190, 0.18, 'sawtooth', 0.12, 130, 0.24);
    this.playTone(230, 0.3, 'sawtooth', 0.14, 110, 0.48);
  }

  public playBossHit(): void {
    this.playTone(210, 0.11, 'square', 0.1, 95);
  }

  public playBossDefeat(): void {
    this.playTone(220, 0.32, 'sawtooth', 0.16, 55, 0);
    this.playTone(440, 0.16, 'triangle', 0.14, 660, 0.18);
    this.playTone(660, 0.2, 'triangle', 0.14, 880, 0.34);
    this.playTone(880, 0.4, 'triangle', 0.16, 1320, 0.52);
  }

  public playLifeLost(): void {
    this.playTone(280, 0.22, 'sawtooth', 0.14, 90, 0);
    this.playTone(160, 0.3, 'sawtooth', 0.14, 55, 0.14);
  }

  public playStageClear(): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'triangle', 0.11, n * 1.03, i * 0.08);
    });
  }

  public playGameOver(): void {
    const notes = [330, 293.66, 246.94, 174.61];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'sawtooth', 0.11, n * 0.92, i * 0.14);
    });
  }
}

export const soundEngine = new ArcadeSoundEngine();
