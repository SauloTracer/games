export class NavalAudioController {
  private context: AudioContext | null = null;
  private volume = 0.09;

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

  /** Ruído filtrado: agudo soa como respingo, grave como explosão. */
  private playNoise(cutoff: number, duration: number, volume: number) {
    const context = this.ensureContext();
    if (!context) {
      return;
    }
    const start = context.currentTime;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, start);
    filter.frequency.exponentialRampToValueAtTime(cutoff / 4, start + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(start);
  }

  playMiss() {
    this.playNoise(1800, 0.25, 0.06);
  }

  playHit() {
    this.playNoise(700, 0.35, 0.22);
    this.playTone(110, 0.25, "triangle");
  }

  playSunk() {
    this.playNoise(500, 0.7, 0.26);
    this.playTone(196, 0.2, "triangle");
    this.playTone(147, 0.22, "triangle", 0.16);
    this.playTone(98, 0.35, "triangle", 0.34);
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
