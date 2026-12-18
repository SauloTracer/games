export class WordsearchAudioController {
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

  playFound() {
    this.playTone(587.33, 0.1, "triangle");
    this.playTone(880, 0.14, "triangle", 0.08);
  }

  playMiss() {
    this.playTone(220, 0.1, "sine");
  }

  playVictory() {
    this.playTone(523.25, 0.12, "triangle");
    this.playTone(659.25, 0.12, "triangle", 0.09);
    this.playTone(783.99, 0.12, "triangle", 0.18);
    this.playTone(1046.5, 0.22, "sine", 0.27);
  }
}
