import type { MemoryBoard, MemoryFlipEvent, MemoryLevel } from "@/components/memory/game/types";

export const MEMORY_LEVELS: Record<MemoryLevel, { cols: number; rows: number }> = {
  easy: { cols: 4, rows: 3 },
  medium: { cols: 4, rows: 4 },
  hard: { cols: 6, rows: 4 },
  expert: { cols: 6, rows: 6 },
};

export const MEMORY_LEVEL_ORDER: MemoryLevel[] = ["easy", "medium", "hard", "expert"];

export function isMemoryLevel(value: unknown): value is MemoryLevel {
  return typeof value === "string" && value in MEMORY_LEVELS;
}

export function pairCount(level: MemoryLevel) {
  const { cols, rows } = MEMORY_LEVELS[level];
  return (cols * rows) / 2;
}

export function levelLabel(level: MemoryLevel) {
  const { cols, rows } = MEMORY_LEVELS[level];
  return `${cols}x${rows}`;
}

function shuffle<T>(items: T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

/**
 * Cria um tabuleiro com `pairs` pares embaralhados.
 * `symbolCount` é quantos símbolos existem; cada partida sorteia quais aparecem.
 */
export function createBoard(level: MemoryLevel, symbolCount: number, random: () => number = Math.random): MemoryBoard {
  const pairs = pairCount(level);
  const symbols = shuffle(
    Array.from({ length: symbolCount }, (_, index) => index),
    random,
  ).slice(0, pairs);
  const deck = shuffle([...symbols, ...symbols], random);
  return {
    cards: deck.map((symbol, id) => ({ id, symbol, matched: false })),
    open: [],
    moves: 0,
    matchedPairs: 0,
  };
}

export function isSolved(board: MemoryBoard) {
  return board.cards.length > 0 && board.matchedPairs * 2 === board.cards.length;
}

/** Esconde um par errado que ficou à mostra. */
export function hideMismatch(board: MemoryBoard): MemoryBoard {
  return board.open.length === 2 ? { ...board, open: [] } : board;
}

/**
 * Vira a carta `index`. Se um par errado ainda estiver aberto, ele é escondido primeiro,
 * para o jogador não precisar esperar a animação.
 * Devolve `null` quando o toque não muda nada (carta já aberta ou já encontrada).
 */
export function flipCard(current: MemoryBoard, index: number): { board: MemoryBoard; event: MemoryFlipEvent } | null {
  const board = hideMismatch(current);
  const card = board.cards[index];
  if (!card || card.matched || board.open.includes(index)) {
    return null;
  }

  if (board.open.length === 0) {
    return { board: { ...board, open: [index] }, event: "flip" };
  }

  const first = board.open[0];
  const moves = board.moves + 1;
  if (board.cards[first].symbol !== card.symbol) {
    return { board: { ...board, open: [first, index], moves }, event: "mismatch" };
  }

  const cards = board.cards.map((item, position) =>
    position === first || position === index ? { ...item, matched: true } : item,
  );
  const next: MemoryBoard = { cards, open: [], moves, matchedPairs: board.matchedPairs + 1 };
  return { board: next, event: isSolved(next) ? "win" : "match" };
}
