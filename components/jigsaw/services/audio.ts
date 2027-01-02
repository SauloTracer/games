export class JigsawAudioController {
  private context: AudioContext | null = null;

  private tone(frequency: number, duration: number, type: OscillatorType, delay = 0) {
    if (typeof window === "undefined") return;
    if (!this.context) {
      const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      this.context = new AudioCtor();
    }
    const context = this.context;
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  playPlace() {
    this.tone(220, 0.05, "triangle");
  }

  playSnap() {
    this.tone(520, 0.05, "triangle");
    this.tone(780, 0.09, "triangle", 0.05);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => this.tone(note, 0.2, "triangle", index * 0.11));
  }
}
