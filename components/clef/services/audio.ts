import type { Song } from "@/components/clef/game/music";

/** Piano sintetizado: harmônicos que somem em tempos diferentes, com um eco curto de sala. */
export class ClefAudio {
  private context: AudioContext | null = null;
  private output: GainNode | null = null;
  private playing: { stop: () => void }[] = [];
  private timers: number[] = [];
  enabled = true;

  private ensure() {
    if (typeof window === "undefined") return null;
    if (!this.context) {
      const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      const context = new AudioCtor();
      const output = context.createGain();
      output.gain.value = 0.5;
      const limiter = context.createDynamicsCompressor();
      const delay = context.createDelay(0.5);
      const wet = context.createGain();
      const feedback = context.createGain();
      delay.delayTime.value = 0.11;
      wet.gain.value = 0.16;
      feedback.gain.value = 0.32;
      output.connect(limiter);
      output.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(limiter);
      limiter.connect(context.destination);
      this.context = context;
      this.output = output;
    }
    if (this.context.state === "suspended") void this.context.resume();
    return this.context;
  }

  /** Precisa ser chamado dentro de um toque ou tecla, senão o navegador não libera o som. */
  unlock() {
    if (this.enabled) this.ensure();
  }

  note(midi: number, { duration = 1.1, volume = 0.5, delay = 0 } = {}) {
    if (!this.enabled) return;
    const context = this.ensure();
    if (!context || !this.output) return;
    const at = context.currentTime + delay;
    const frequency = 440 * 2 ** ((midi - 69) / 12);
    const voice = context.createGain();
    voice.gain.setValueAtTime(0.0001, at);
    voice.gain.exponentialRampToValueAtTime(volume, at + 0.006);
    voice.gain.setValueAtTime(volume, at + 0.02);
    voice.gain.exponentialRampToValueAtTime(0.0001, at + duration + 0.25);
    voice.connect(this.output);
    const oscillators: OscillatorNode[] = [];
    [1, 0.45, 0.22, 0.1, 0.06].forEach((level, i) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency * (i + 1) * (1 + 0.0004 * i * i);
      gain.gain.setValueAtTime(level * 0.55, at);
      gain.gain.exponentialRampToValueAtTime(0.0008, at + (duration + 0.3) / (1 + i * 0.7));
      oscillator.connect(gain);
      gain.connect(voice);
      oscillator.start(at);
      oscillator.stop(at + duration + 0.3);
      oscillators.push(oscillator);
    });
    const entry = {
      stop: () => {
        voice.gain.cancelScheduledValues(context.currentTime);
        voice.gain.setTargetAtTime(0.0001, context.currentTime, 0.03);
      },
    };
    oscillators[0].onended = () => {
      this.playing = this.playing.filter((item) => item !== entry);
      voice.disconnect();
    };
    if (delay > 0) this.playing.push(entry);
  }

  private thump(from: number, to: number, duration: number, volume: number, type: OscillatorType = "sine", delay = 0) {
    if (!this.enabled) return;
    const context = this.ensure();
    if (!context || !this.output) return;
    const at = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, at);
    oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    oscillator.connect(gain);
    gain.connect(this.output);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }

  wrong() {
    this.thump(120, 60, 0.16, 0.35);
  }

  hurt() {
    this.thump(220, 55, 0.35, 0.3, "triangle");
  }

  click(strong: boolean, delay = 0) {
    this.thump(strong ? 1500 : 1000, strong ? 1200 : 800, 0.05, 0.3, "square", delay);
  }

  arpeggio(midis: number[], gap = 0.07, volume = 0.3, delay = 0.12) {
    midis.forEach((midi, i) => this.note(midi, { delay: delay + i * gap, duration: 0.6, volume }));
  }

  /** Toca a canção no ritmo escrito. `onNote` acompanha qual nota está soando. */
  song(song: Pick<Song, "notes" | "bpm">, delay = 0, onNote?: (index: number) => void) {
    this.stop();
    const beat = 60 / song.bpm;
    let at = delay;
    song.notes.forEach((note, index) => {
      if (!note.rest) this.note(note.midi, { delay: at + 0.02, duration: note.dur * beat * 0.95, volume: 0.42 });
      if (onNote) this.timers.push(window.setTimeout(() => onNote(index), at * 1000));
      at += note.dur * beat;
    });
    if (onNote) this.timers.push(window.setTimeout(() => onNote(-1), at * 1000));
  }

  stop() {
    this.playing.forEach((item) => item.stop());
    this.playing = [];
    this.timers.forEach((timer) => window.clearTimeout(timer));
    this.timers = [];
  }
}
