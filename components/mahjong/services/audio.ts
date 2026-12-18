export class MahjongAudioController {
  private context: AudioContext | null = null;
  private volume = 0.07;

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

  /** Clique de madeira ao escolher uma peça. */
  playSelect() {
    this.playTone(880, 0.05, "triangle");
  }

  playMatch() {
    this.playTone(660, 0.08, "triangle");
    this.playTone(990, 0.12, "sine", 0.06);
  }

  playBlocked() {
    this.playTone(180, 0.1, "square");
  }

  playShuffle() {
    [520, 440, 600, 480].forEach((frequency, index) => this.playTone(frequency, 0.05, "triangle", index * 0.04));
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.16, "triangle", index * 0.1));
  }
}
