export class BuracoAudioController {
  private context: AudioContext | null = null;
  private volume = 0.08;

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

  async unlock() {
    const context = this.ensureContext();
    if (context?.state === "suspended") {
      await context.resume();
    }
  }

  private playTone(frequency: number, duration: number, type: OscillatorType, delay = 0) {
    const context = this.ensureContext();
    if (!context) {
      return;
    }
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(this.volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  playDraw() {
    this.playTone(420, 0.05, "triangle");
  }

  playDiscard() {
    this.playTone(300, 0.07, "triangle");
  }

  playMeld() {
    this.playTone(523.25, 0.07, "triangle");
    this.playTone(659.25, 0.1, "triangle", 0.06);
  }

  playCanasta() {
    [523.25, 659.25, 880].forEach((frequency, index) => this.playTone(frequency, 0.14, "triangle", index * 0.08));
  }

  playMorto() {
    [262, 330, 392].forEach((frequency, index) => this.playTone(frequency, 0.12, "square", index * 0.07));
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.18, "triangle", index * 0.1));
  }

  playDefeat() {
    this.playTone(392, 0.14, "triangle");
    this.playTone(311.13, 0.24, "sine", 0.12);
  }
}
