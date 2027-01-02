import { ANSWERS } from "@/components/secret-word/game/answers";
import type { LetterMark, SecretWordRound, WordLength } from "@/components/secret-word/game/types";
import type { Language } from "@/lib/i18n";

export const WORD_LENGTHS: WordLength[] = [4, 5, 6];
export const MAX_ATTEMPTS = 7;
export const DAILY_LENGTH: WordLength = 5;

/** Minúsculas e sem acentos. O ñ do espanhol continua sendo uma letra à parte. */
export function plainWord(word: string) {
  return word
    .toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "ñ");
}

export function answersFor(language: Language, length: WordLength) {
  return ANSWERS[language][length].split(" ");
}

/**
 * Primeiro marca as letras no lugar certo; depois distribui as que sobraram na resposta.
 * Assim uma letra repetida na tentativa só é marcada quantas vezes existir na palavra.
 */
export function scoreGuess(answer: string, guess: string): LetterMark[] {
  const target = [...plainWord(answer)];
  const letters = [...guess];
  const marks: LetterMark[] = letters.map((letter, index) => (letter === target[index] ? "right" : "absent"));
  const left = target.filter((_, index) => marks[index] !== "right");
  letters.forEach((letter, index) => {
    if (marks[index] === "right") return;
    const found = left.indexOf(letter);
    if (found >= 0) {
      marks[index] = "moved";
      left.splice(found, 1);
    }
  });
  return marks;
}

const MARK_RANK: Record<LetterMark, number> = { absent: 0, moved: 1, right: 2 };

/** O que já se sabe de cada letra, para colorir o teclado. */
export function letterMarks(answer: string, guesses: string[]) {
  const known: Record<string, LetterMark> = {};
  for (const guess of guesses) {
    scoreGuess(answer, guess).forEach((mark, index) => {
      const letter = guess[index];
      if (!known[letter] || MARK_RANK[mark] > MARK_RANK[known[letter]]) known[letter] = mark;
    });
  }
  return known;
}

export function roundStatus(round: SecretWordRound): "playing" | "won" | "lost" {
  if (round.guesses.at(-1) === plainWord(round.answer)) return "won";
  return round.guesses.length >= MAX_ATTEMPTS ? "lost" : "playing";
}

/** Sorteia, entre as posições ainda não acertadas, a que a dica vai revelar. */
export function pickHint(round: SecretWordRound): number | null {
  const answer = plainWord(round.answer);
  const open = [...answer].map((_, index) => index).filter((index) => round.guesses.every((guess) => guess[index] !== answer[index]));
  return open.length ? open[Math.floor(Math.random() * open.length)] : null;
}

export function todayKey(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/**
 * Palavra do dia: a mesma para todo mundo no mesmo idioma. O passo é primo e maior que as
 * listas, então a sequência passa por todas as palavras antes de repetir alguma.
 */
export function dailyAnswer(language: Language, date: string) {
  const words = answersFor(language, DAILY_LENGTH);
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return words[(day * 7919) % words.length];
}

/** Sorteia uma palavra que não tenha saído há pouco. */
export function randomAnswer(language: Language, length: WordLength, recent: string[]) {
  const words = answersFor(language, length);
  const fresh = words.filter((word) => !recent.includes(word));
  const pool = fresh.length ? fresh : words;
  return pool[Math.floor(Math.random() * pool.length)];
}

const MARK_EMOJI: Record<LetterMark, string> = { right: "🔵", moved: "🔸", absent: "▫️" };

export function emojiRows(answer: string, guesses: string[]) {
  return guesses.map((guess) => scoreGuess(answer, guess).map((mark) => MARK_EMOJI[mark]).join("")).join("\n");
}
