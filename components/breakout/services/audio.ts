type AudioSettings = {
  volume: number;
  muted: boolean;
};

/** Efeitos sintetizados com Web Audio (sem arquivos de som). */
export class BreakoutAudioController {
  private context: AudioContext | null = null;
  private settings: AudioSettings = { volume: 70, muted: false };

  private ensureContext() {
    if (typeof window === "undefined") {
      return null;
    }
    if (!this.context) {
      const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }
      this.context = new AudioCtor();
    }
    return this.context;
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

  private playTone(frequency: number, duration: number, type: OscillatorType, gainValue: number, delay = 0) {
    const context = this.ensureContext();
    if (!context || this.settings.muted || this.settings.volume === 0) {
      return;
    }
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue * (this.settings.volume / 100), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  playPaddle() {
    this.playTone(330, 0.07, "square", 0.04);
  }

  playWall() {
    this.playTone(220, 0.05, "triangle", 0.04);
  }

  playBrick(combo: number) {
    // O tom sobe com o combo, até um limite.
    this.playTone(520 + Math.min(combo, 12) * 40, 0.08, "square", 0.045);
  }

  playBrickHit() {
    this.playTone(400, 0.06, "triangle", 0.05);
  }

  playPowerUp() {
    this.playTone(660, 0.1, "sine", 0.07);
    this.playTone(880, 0.12, "sine", 0.06, 0.08);
  }

  playLifeLost() {
    this.playTone(240, 0.2, "sawtooth", 0.06);
    this.playTone(160, 0.3, "triangle", 0.06, 0.12);
  }

  playLevelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => this.playTone(note, 0.16, "triangle", 0.07, index * 0.09));
  }

  playGameOver() {
    this.playTone(180, 0.3, "sawtooth", 0.08);
    this.playTone(120, 0.45, "triangle", 0.06, 0.15);
  }
}
