export class SenhaAudioController {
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

  /** Som curto ao colocar um pino; o tom sobe com o índice da cor. */
  playPeg(color: number) {
    this.playTone(330 + color * 40, 0.07, "triangle");
  }

  /** Um bip por pino da dica: agudo para posição certa, médio para cor certa. */
  playFeedback(exact: number, partial: number) {
    let delay = 0;
    for (let index = 0; index < exact; index += 1) {
      this.playTone(880, 0.08, "sine", delay);
      delay += 0.09;
    }
    for (let index = 0; index < partial; index += 1) {
      this.playTone(587.33, 0.08, "sine", delay);
      delay += 0.09;
    }
    if (exact + partial === 0) {
      this.playTone(196, 0.14, "triangle");
    }
  }

  playVictory() {
    this.playTone(523.25, 0.12, "triangle");
    this.playTone(659.25, 0.12, "triangle", 0.1);
    this.playTone(783.99, 0.12, "triangle", 0.2);
    this.playTone(1046.5, 0.22, "sine", 0.3);
  }

  playDefeat() {
    this.playTone(392, 0.14, "triangle");
    this.playTone(311.13, 0.14, "triangle", 0.14);
    this.playTone(261.63, 0.24, "triangle", 0.28);
  }
}
