type AudioSettings = {
  volume: number;
  muted: boolean;
};

/** Efeitos sintetizados com Web Audio (nenhum arquivo de som). */
export class PopcornAudioController {
  private context: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private settings: AudioSettings = { volume: 70, muted: false };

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

  private get level() {
    return this.settings.muted ? 0 : this.settings.volume / 100;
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

  private playTone(frequency: number, endFrequency: number, duration: number, type: OscillatorType, gainValue: number) {
    const context = this.ensureContext();
    if (!context || this.level === 0) {
      return;
    }
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(gainValue * this.level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  private playNoise(duration: number, cutoff: number, gainValue: number) {
    const context = this.ensureContext();
    if (!context || this.level === 0) {
      return;
    }
    if (!this.noiseBuffer) {
      const length = Math.floor(context.sampleRate * 0.8);
      this.noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) {
        data[index] = Math.random() * 2 - 1;
      }
    }
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff / 6), now + duration);
    const gain = context.createGain();
    gain.gain.setValueAtTime(gainValue * this.level, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start(now);
    source.stop(now + duration);
  }

  private playNotes(notes: [frequency: number, delay: number][], duration = 0.16, type: OscillatorType = "triangle", gain = 0.07) {
    for (const [frequency, delay] of notes) {
      window.setTimeout(() => this.playTone(frequency, frequency, duration, type, gain), delay);
    }
  }

  playPlant() {
    this.playTone(180, 120, 0.1, "sine", 0.14);
  }

  /** Uma rajada de estalos curtos, como milho na panela. */
  playPop() {
    for (let index = 0; index < 7; index += 1) {
      window.setTimeout(() => {
        this.playNoise(0.07, 2600 + Math.random() * 2400, 0.26);
        this.playTone(500 + Math.random() * 500, 180, 0.06, "triangle", 0.06);
      }, index * 38 + Math.random() * 25);
    }
  }

  playRoll() {
    this.playTone(140, 340, 0.28, "sawtooth", 0.03);
  }

  playEat() {
    this.playTone(720, 980, 0.05, "sine", 0.05);
  }

  playItem() {
    this.playNotes([[440, 0], [587.33, 70]]);
  }

  playGold() {
    this.playNotes([[587.33, 0], [739.99, 80], [880, 160]]);
  }

  playNap() {
    this.playTone(420, 210, 0.35, "sine", 0.07);
  }

  playOpen() {
    this.playNotes([[392, 0], [493.88, 110], [587.33, 220], [783.99, 330]], 0.24);
  }

  playHurt() {
    this.playTone(310, 90, 0.35, "square", 0.05);
  }

  playClear() {
    this.playNotes([[440, 0], [554.37, 120], [493.88, 240], [659.25, 360], [880, 500]], 0.22);
  }

  playGameOver() {
    this.playNotes([[330, 0], [293.66, 170], [220, 340]], 0.3);
  }
}
