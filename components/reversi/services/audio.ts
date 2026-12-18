export class ReversiAudioController {
  private context: AudioContext | null = null;
  private volume = 0.08;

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

  /** Um clique curto, um pouco mais grave quando vira muitas peças. */
  playMove(flipped: number) {
    this.playTone(Math.max(260, 520 - flipped * 25), 0.09, "triangle");
  }

  playPass() {
    this.playTone(330, 0.12, "sine");
    this.playTone(262, 0.16, "sine", 0.1);
  }

  playWin() {
    this.playTone(523.25, 0.12, "triangle");
    this.playTone(659.25, 0.12, "triangle", 0.09);
    this.playTone(783.99, 0.2, "sine", 0.18);
  }

  playLose() {
    this.playTone(392, 0.14, "triangle");
    this.playTone(311.13, 0.22, "sine", 0.12);
  }
}
