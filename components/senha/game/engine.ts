import type { SenhaAttempt, SenhaDifficulty, SenhaFeedback, SenhaLevel, SenhaPeg } from "@/components/senha/game/types";

export const SENHA_LEVELS: Record<SenhaDifficulty, SenhaLevel> = {
  easy: { length: 4, colors: 6, maxAttempts: 10, allowRepeats: false },
  medium: { length: 4, colors: 6, maxAttempts: 10, allowRepeats: true },
  hard: { length: 5, colors: 8, maxAttempts: 12, allowRepeats: true },
};

export const SENHA_DIFFICULTIES: SenhaDifficulty[] = ["easy", "medium", "hard"];

/** Paleta dos pinos: cores bem separadas entre si, em ordem de uso (os níveis usam as primeiras N). */
export const SENHA_PALETTE = [
  { fill: "#E5484D", text: "#FFFFFF" },
  { fill: "#F5C83D", text: "#16233F" },
  { fill: "#2FB37A", text: "#FFFFFF" },
  { fill: "#3B7BE0", text: "#FFFFFF" },
  { fill: "#F28C28", text: "#16233F" },
  { fill: "#8B5CF6", text: "#FFFFFF" },
  { fill: "#EC6FB5", text: "#16233F" },
  { fill: "#22B8CF", text: "#16233F" },
] as const;

export function createSecret(level: SenhaLevel, random: () => number = Math.random) {
  if (level.allowRepeats) {
    return Array.from({ length: level.length }, () => Math.floor(random() * level.colors));
  }

  const pool = Array.from({ length: level.colors }, (_, index) => index);
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [pool[index], pool[other]] = [pool[other], pool[index]];
  }
  return pool.slice(0, level.length);
}

/**
 * Compara a tentativa com a senha.
 * `exact` conta as posições certas; `partial` conta as cores que existem na senha mas estão em
 * outro lugar, sem contar a mesma cor duas vezes.
 */
export function scoreGuess(secret: number[], guess: number[]): SenhaFeedback {
  let exact = 0;
  const secretLeft = new Map<number, number>();
  const guessLeft = new Map<number, number>();

  for (let index = 0; index < secret.length; index += 1) {
    if (secret[index] === guess[index]) {
      exact += 1;
    } else {
      secretLeft.set(secret[index], (secretLeft.get(secret[index]) ?? 0) + 1);
      guessLeft.set(guess[index], (guessLeft.get(guess[index]) ?? 0) + 1);
    }
  }

  let partial = 0;
  for (const [color, count] of guessLeft) {
    partial += Math.min(count, secretLeft.get(color) ?? 0);
  }

  return { exact, partial };
}

export function isCompleteGuess(current: SenhaPeg[]): current is number[] {
  return current.every((peg) => peg !== null);
}

export function isSolved(feedback: SenhaFeedback, level: SenhaLevel) {
  return feedback.exact === level.length;
}

/** Quantas senhas ainda batem com todas as dicas recebidas (dá ao jogador uma noção do progresso). */
export function countRemainingCodes(level: SenhaLevel, attempts: SenhaAttempt[]) {
  let remaining = 0;
  const code = new Array<number>(level.length).fill(0);

  const visit = (position: number, used: number) => {
    if (position === level.length) {
      for (const attempt of attempts) {
        const feedback = scoreGuess(code, attempt.guess);
        if (feedback.exact !== attempt.feedback.exact || feedback.partial !== attempt.feedback.partial) {
          return;
        }
      }
      remaining += 1;
      return;
    }
    for (let color = 0; color < level.colors; color += 1) {
      if (!level.allowRepeats && used & (1 << color)) {
        continue;
      }
      code[position] = color;
      visit(position + 1, used | (1 << color));
    }
  };

  visit(0, 0);
  return remaining;
}

export function emptyGuess(level: SenhaLevel): SenhaPeg[] {
  return new Array<SenhaPeg>(level.length).fill(null);
}

/** Linha de texto para compartilhar: 🟢 por posição certa, 🟡 por cor certa, ⚪ pelo resto. */
export function feedbackEmoji(feedback: SenhaFeedback, length: number) {
  const misses = Math.max(0, length - feedback.exact - feedback.partial);
  return "🟢".repeat(feedback.exact) + "🟡".repeat(feedback.partial) + "⚪".repeat(misses);
}
