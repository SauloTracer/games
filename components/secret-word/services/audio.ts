import type { LetterMark } from "@/components/secret-word/game/types";

export class SecretWordAudio {
  private context: AudioContext | null = null;

  private tone(frequency: number, duration: number, delay = 0, type: OscillatorType = "triangle") {
    try {
      this.context ??= new AudioContext();
      if (this.context.state === "suspended") void this.context.resume();
      const start = this.context.currentTime + delay;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    } catch {
      // Navegador sem áudio: o jogo segue em silêncio.
    }
  }

  key() {
    this.tone(420, 0.05);
  }

  refuse() {
    this.tone(180, 0.14);
  }

  /** Uma nota por letra: aguda no lugar certo, média em outro lugar, grave fora da palavra. */
  marks(marks: LetterMark[]) {
    const notes: Record<LetterMark, number> = { right: 784, moved: 523, absent: 262 };
    marks.forEach((mark, index) => this.tone(notes[mark], 0.1, index * 0.09, "sine"));
  }

  finish(won: boolean) {
    (won ? [523, 659, 784, 1047] : [392, 311, 262]).forEach((note, index) => this.tone(note, 0.2, 0.5 + index * 0.12));
  }
}
