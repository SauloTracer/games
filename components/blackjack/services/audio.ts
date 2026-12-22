export class BlackjackAudioController {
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

  playCards(count: number) {
    for (let index = 0; index < count; index++) {
      this.playTone(520 + (index % 2) * 60, 0.05, "triangle", index * 0.13);
    }
  }

  playChip() {
    this.playTone(1180, 0.05, "triangle");
    this.playTone(1560, 0.06, "triangle", 0.04);
  }

  playWin() {
    [523.25, 659.25, 783.99].forEach((frequency, index) => this.playTone(frequency, 0.16, "triangle", index * 0.09));
  }

  playBlackjack() {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => this.playTone(frequency, 0.18, "triangle", index * 0.1));
  }

  playPush() {
    this.playTone(440, 0.12, "sine");
  }

  playLose() {
    this.playTone(330, 0.14, "triangle");
    this.playTone(247, 0.22, "sine", 0.12);
  }
}
