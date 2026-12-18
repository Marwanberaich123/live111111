import type { GiftDef } from '../data/gifts';

class RaceSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(value: boolean) {
    this.muted = value;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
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
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCountdownTick(isGo: boolean) {
    if (isGo) {
      this.playTone(523.25, 0.35, 'sawtooth', 0.08, 783.99, 0);
      this.playTone(1046.5, 0.45, 'triangle', 0.1, 1046.5, 0.04);
    } else {
      this.playTone(440, 0.18, 'sine', 0.09);
    }
  }

  playGiftBoost(tier: GiftDef['tier']) {
    if (tier === 'light') {
      this.playTone(520, 0.1, 'sine', 0.05, 760);
    } else if (tier === 'mid') {
      this.playTone(480, 0.12, 'triangle', 0.07, 880);
      this.playTone(720, 0.14, 'sine', 0.05, 1040, 0.05);
    } else if (tier === 'super') {
      this.playTone(300, 0.25, 'sawtooth', 0.07, 920);
      this.playTone(587.33, 0.22, 'triangle', 0.07, 1174.66, 0.06);
    } else {
      // Lion mega fanfare
      this.playTone(196, 0.35, 'sawtooth', 0.09, 392, 0);
      this.playTone(392, 0.28, 'triangle', 0.09, 587.33, 0.08);
      this.playTone(587.33, 0.32, 'triangle', 0.09, 783.99, 0.16);
      this.playTone(783.99, 0.5, 'sine', 0.1, 1046.5, 0.24);
    }
  }

  playLeadChange() {
    this.playTone(659.25, 0.11, 'sine', 0.05);
    this.playTone(880, 0.14, 'sine', 0.055, undefined, 0.06);
  }

  playVictoryFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durations = [0.16, 0.16, 0.16, 0.25, 0.14, 0.75];
    notes.forEach((n, i) => {
      this.playTone(n, durations[i], i === notes.length - 1 ? 'triangle' : 'sawtooth', 0.075, undefined, delays[i]);
    });
  }
}

export const soundEngine = new RaceSoundEngine();
