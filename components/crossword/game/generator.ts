import type { Language } from "@/lib/i18n";
import type {
  BankWord,
  CrosswordDifficulty,
  CrosswordDirection,
  CrosswordEntry,
  CrosswordPuzzle,
} from "@/components/crossword/game/types";
import { getBank } from "@/components/crossword/game/words";

/**
 * Monta a cruzada na hora: a primeira palavra vai no meio e cada nova palavra precisa cruzar
 * com alguma que já está na grade, sem encostar de lado em outra. São várias tentativas com a
 * mesma semente e fica a grade com mais cruzamentos.
 */
export const difficultySpecs: Record<CrosswordDifficulty, { size: number; maxWords: number; hardShare: number }> = {
  easy: { size: 9, maxWords: 12, hardShare: 0 },
  medium: { size: 11, maxWords: 18, hardShare: 0.45 },
  hard: { size: 13, maxWords: 26, hardShare: 0.8 },
};

const ATTEMPTS = 16;
/** Palavras sorteadas do banco em cada tentativa. */
const POOL_SIZE = 130;

type Placed = { word: BankWord; row: number; col: number; direction: CrosswordDirection };
type Layout = { placed: Placed[]; grid: string[]; score: number };

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromText(text: string) {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function todayKey(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function shuffle<T>(items: T[], random: () => number) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Cruzamentos que a palavra teria nessa posição, ou -1 se ela não couber. */
function countCrossings(grid: string[], taken: Uint8Array, size: number, answer: string, row: number, col: number, direction: CrosswordDirection) {
  const dRow = direction === "down" ? 1 : 0;
  const dCol = 1 - dRow;
  const endRow = row + dRow * (answer.length - 1);
  const endCol = col + dCol * (answer.length - 1);
  if (row < 0 || col < 0 || endRow >= size || endCol >= size) {
    return -1;
  }
  const at = (r: number, c: number) => (r < 0 || c < 0 || r >= size || c >= size ? "" : grid[r * size + c]);
  // Antes e depois da palavra a casa tem de estar livre.
  if (at(row - dRow, col - dCol) || at(endRow + dRow, endCol + dCol)) {
    return -1;
  }
  let crossings = 0;
  for (let i = 0; i < answer.length; i += 1) {
    const r = row + dRow * i;
    const c = col + dCol * i;
    const current = at(r, c);
    if (current) {
      // Cruzar só na perpendicular: nunca por cima de outra palavra da mesma direção.
      if (current !== answer[i] || taken[r * size + c] & (1 << dRow)) {
        return -1;
      }
      crossings += 1;
    } else if (at(r + dCol, c + dRow) || at(r - dCol, c - dRow)) {
      return -1;
    }
  }
  return crossings;
}

function buildLayout(pool: BankWord[], size: number, maxWords: number, random: () => number): Layout {
  const grid = new Array<string>(size * size).fill("");
  /** Direções que já passam em cada casa: bit 0 = horizontal, bit 1 = vertical. */
  const taken = new Uint8Array(size * size);
  const placed: Placed[] = [];
  let crossingTotal = 0;

  const place = (word: BankWord, row: number, col: number, direction: CrosswordDirection) => {
    for (let i = 0; i < word.answer.length; i += 1) {
      const r = direction === "down" ? row + i : row;
      const c = direction === "down" ? col : col + i;
      grid[r * size + c] = word.answer[i];
      taken[r * size + c] |= direction === "down" ? 2 : 1;
    }
    placed.push({ word, row, col, direction });
  };

  let remaining = pool.filter((word) => word.answer.length <= size);
  const first = remaining.find((word) => word.answer.length >= 6) ?? remaining[0];
  place(first, Math.floor(size / 2) - 1, Math.floor((size - first.answer.length) / 2), "across");
  remaining = remaining.filter((word) => word.answer !== first.answer);

  while (placed.length < maxWords) {
    let best: (Placed & { crossings: number; score: number }) | null = null;
    // Casas que ainda aceitam um cruzamento, por letra.
    const anchors = new Map<string, number[]>();
    grid.forEach((letter, cell) => {
      if (letter && taken[cell] !== 3) {
        anchors.set(letter, [...(anchors.get(letter) ?? []), cell]);
      }
    });
    for (const word of remaining) {
      for (let i = 0; i < word.answer.length; i += 1) {
        for (const cell of anchors.get(word.answer[i]) ?? []) {
          const direction = taken[cell] === 1 ? "down" : "across";
          const row = Math.floor(cell / size) - (direction === "down" ? i : 0);
          const col = (cell % size) - (direction === "down" ? 0 : i);
          const crossings = countCrossings(grid, taken, size, word.answer, row, col, direction);
          if (crossings < 1) {
            continue;
          }
          const score = crossings * 4 + word.answer.length * 0.3 + random() * 2.5;
          if (!best || score > best.score) {
            best = { word, row, col, direction, crossings, score };
          }
        }
      }
    }
    if (!best) {
      break;
    }
    place(best.word, best.row, best.col, best.direction);
    crossingTotal += best.crossings;
    const used = best.word.answer;
    remaining = remaining.filter((word) => word.answer !== used);
  }

  return { placed, grid, score: crossingTotal * 3 + placed.length * 2 + grid.filter(Boolean).length * 0.5 };
}

function toPuzzle(layout: Layout, size: number, language: Language, difficulty: CrosswordDifficulty, daily: string | null): CrosswordPuzzle {
  // Corta as bordas vazias.
  const used = layout.grid.flatMap((letter, index) => (letter ? [index] : []));
  const rowsUsed = used.map((index) => Math.floor(index / size));
  const colsUsed = used.map((index) => index % size);
  const top = Math.min(...rowsUsed);
  const left = Math.min(...colsUsed);
  const rows = Math.max(...rowsUsed) - top + 1;
  const cols = Math.max(...colsUsed) - left + 1;
  const solution = Array.from({ length: rows * cols }, (_, index) => {
    const row = Math.floor(index / cols) + top;
    const col = (index % cols) + left;
    return layout.grid[row * size + col] || null;
  });

  const startOf = (item: Placed) => (item.row - top) * cols + (item.col - left);
  const starts = [...new Set(layout.placed.map(startOf))].sort((a, b) => a - b);
  const entries: CrosswordEntry[] = layout.placed
    .map((item) => {
      const start = startOf(item);
      const step = item.direction === "down" ? cols : 1;
      return {
        number: starts.indexOf(start) + 1,
        direction: item.direction,
        cells: Array.from(item.word.answer, (_, i) => start + i * step),
        clue: item.word.clue,
      };
    })
    .sort((a, b) => (a.direction === b.direction ? a.number - b.number : a.direction === "across" ? -1 : 1));

  return { language, difficulty, rows, cols, solution, entries, daily };
}

export function generateCrossword({
  language,
  difficulty,
  seed,
  daily = null,
  avoid = [],
}: {
  language: Language;
  difficulty: CrosswordDifficulty;
  seed: number;
  daily?: string | null;
  /** Respostas usadas há pouco, que só voltam se faltar palavra. */
  avoid?: string[];
}): CrosswordPuzzle {
  const spec = difficultySpecs[difficulty];
  const random = mulberry32(seed);
  const bank = getBank(language);
  const avoided = new Set(avoid);
  const fresh = (words: BankWord[]) => words.filter((word) => !avoided.has(word.answer));
  const easy = fresh(bank.easy);
  const hard = fresh(bank.hard);

  let best: Layout | null = null;
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const hardCount = Math.round(POOL_SIZE * spec.hardShare);
    const mixed = shuffle(
      [...shuffle(hard, random).slice(0, hardCount), ...shuffle(easy, random).slice(0, POOL_SIZE - hardCount)],
      random,
    );
    // A mesma resposta pode ter duas dicas no banco; fica só uma por cruzada.
    const seen = new Set<string>();
    const pool = mixed.filter((word) => !seen.has(word.answer) && seen.add(word.answer));
    const layout = buildLayout(pool, spec.size, spec.maxWords, random);
    if (!best || layout.score > best.score) {
      best = layout;
    }
  }
  return toPuzzle(best as Layout, spec.size, language, difficulty, daily);
}
