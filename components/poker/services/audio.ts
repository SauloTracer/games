export class PokerAudioController {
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

  playCard() {
    this.playTone(520, 0.05, "triangle");
    this.playTone(700, 0.05, "triangle", 0.05);
  }

  playChips() {
    [880, 1040, 960].forEach((frequency, index) => this.playTone(frequency, 0.04, "square", index * 0.04));
  }

  playCheck() {
    this.playTone(180, 0.05, "triangle");
    this.playTone(180, 0.05, "triangle", 0.1);
  }

  playFold() {
    this.playTone(260, 0.09, "sine");
  }

  playTurn() {
    this.playTone(620, 0.1, "sine");
  }

  playWinHand() {
    [523.25, 659.25, 783.99].forEach((frequency, index) => this.playTone(frequency, 0.12, "triangle", index * 0.08));
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.18, "triangle", index * 0.1));
  }

  playDefeat() {
    this.playTone(392, 0.14, "triangle");
    this.playTone(311.13, 0.24, "sine", 0.12);
  }
}
