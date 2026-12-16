import type { RockSize } from "@/components/meteoros/game/types";

type AudioSettings = {
  volume: number;
  muted: boolean;
};

/** Efeitos sintetizados com Web Audio (nenhum arquivo de som). */
export class MeteorosAudioController {
  private context: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private settings: AudioSettings = { volume: 70, muted: false };

  private ensureContext() {
    if (typeof window === "undefined") {
      return null;
    }

    if (!this.context) {
      const AudioCtor =
        window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }
      this.context = new AudioCtor();
    }

    return this.context;
  }

  private get level() {
    return this.settings.muted ? 0 : this.settings.volume / 100;
  }

  updateSettings(settings: AudioSettings) {
    this.settings = settings;
  }

  async unlock() {
    const context = this.ensureContext();
    if (context?.state === "suspended") {
      await context.resume();
    }
  }

  private playTone(frequency: number, endFrequency: number, duration: number, type: OscillatorType, gainValue: number) {
    const context = this.ensureContext();
    if (!context || this.level === 0) {
      return;
    }
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(gainValue * this.level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  private playNoise(duration: number, cutoff: number, gainValue: number) {
    const context = this.ensureContext();
    if (!context || this.level === 0) {
      return;
    }
    if (!this.noiseBuffer) {
      const length = Math.floor(context.sampleRate * 0.8);
      this.noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) {
        data[index] = Math.random() * 2 - 1;
      }
    }
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff / 6), now + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(gainValue * this.level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(now);
    source.stop(now + duration);
  }

  playShot() {
    this.playTone(880, 320, 0.09, "square", 0.035);
  }

  playExplosion(size: RockSize) {
    const settings = { large: [0.55, 900, 0.32], medium: [0.4, 1400, 0.24], small: [0.25, 2200, 0.18] } as const;
    const [duration, cutoff, gain] = settings[size];
    this.playNoise(duration, cutoff, gain);
  }

  playShipDestroyed() {
    this.playNoise(0.9, 1200, 0.4);
    this.playTone(220, 50, 0.7, "sawtooth", 0.08);
  }

  playExtraLife() {
    this.playTone(660, 660, 0.1, "triangle", 0.07);
    window.setTimeout(() => this.playTone(990, 990, 0.16, "triangle", 0.07), 110);
  }

  playWave() {
    this.playTone(330, 660, 0.25, "sine", 0.06);
  }

  playGameOver() {
    this.playTone(300, 90, 0.6, "triangle", 0.08);
  }

  playCheer() {
    this.playTone(523.25, 523.25, 0.12, "triangle", 0.06);
    window.setTimeout(() => this.playTone(659.25, 659.25, 0.12, "triangle", 0.06), 90);
    window.setTimeout(() => this.playTone(783.99, 783.99, 0.18, "sine", 0.07), 180);
    window.setTimeout(() => this.playTone(1046.5, 1046.5, 0.24, "triangle", 0.08), 300);
  }
}
