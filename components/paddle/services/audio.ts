type AudioSettings = {
  volume: number;
  muted: boolean;
};

/** Sons curtos gerados com Web Audio (sem arquivos). */
export class PaddleAudioController {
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
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue * (this.settings.volume / 100), start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  playPaddle(rally: number) {
    // O tom sobe um pouco conforme a troca de bola se alonga.
    this.playTone(440 + Math.min(rally, 20) * 12, 0.07, "square", 0.05);
  }

  playWall() {
    this.playTone(300, 0.05, "square", 0.035);
  }

  playPoint() {
    this.playTone(220, 0.18, "triangle", 0.08);
    this.playTone(165, 0.25, "triangle", 0.06, 0.1);
  }

  playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.18, "triangle", 0.07, index * 0.1));
  }

  playLose() {
    this.playTone(196, 0.3, "sawtooth", 0.07);
    this.playTone(131, 0.45, "triangle", 0.06, 0.15);
  }
}
