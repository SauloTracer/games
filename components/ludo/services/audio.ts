export class LudoAudioController {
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

  playRoll() {
    [190, 240, 170, 260].forEach((frequency, index) => this.playTone(frequency, 0.05, "square", index * 0.07));
  }

  playStep(step: number) {
    this.playTone(330 + step * 24, 0.06, "triangle");
  }

  playCapture() {
    this.playTone(440, 0.1, "sawtooth");
    this.playTone(220, 0.2, "sawtooth", 0.1);
  }

  playHome() {
    this.playTone(659.25, 0.1, "triangle");
    this.playTone(880, 0.18, "triangle", 0.09);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.18, "triangle", index * 0.1));
  }

  playDefeat() {
    this.playTone(392, 0.14, "triangle");
    this.playTone(311.13, 0.24, "sine", 0.12);
  }
}
