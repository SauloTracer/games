import type { FloodLevel, FloodLevelId } from "@/components/flood/game/types";

/** Níveis por tamanho de tabuleiro; tabuleiros maiores também ganham mais cores. */
export const FLOOD_LEVELS: FloodLevel[] = [
  { id: "small", size: 10, colors: 5 },
  { id: "medium", size: 14, colors: 6 },
  { id: "large", size: 18, colors: 6 },
  { id: "huge", size: 22, colors: 7 },
];

export function getLevel(id: FloodLevelId): FloodLevel {
  return FLOOD_LEVELS.find((level) => level.id === id) ?? FLOOD_LEVELS[1];
}

/** Gerador pseudoaleatório com semente (mulberry32), para poder repetir um tabuleiro. */
export function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

export function createBoard(size: number, colors: number, seed: number) {
  const random = createRandom(seed);
  return Array.from({ length: size * size }, () => Math.floor(random() * colors));
}

function neighbors(index: number, size: number) {
  const row = Math.floor(index / size);
  const col = index % size;
  const result: number[] = [];
  if (row > 0) result.push(index - size);
  if (row < size - 1) result.push(index + size);
  if (col > 0) result.push(index - 1);
  if (col < size - 1) result.push(index + 1);
  return result;
}

/**
 * Região dominada: as casas ligadas ao canto superior esquerdo pela mesma cor.
 * Devolve a distância (em passos) de cada casa da região até o canto, ou -1 fora dela.
 */
export function getRegionDistances(board: number[], size: number) {
  const distances = new Array<number>(board.length).fill(-1);
  const color = board[0];
  const queue = [0];
  distances[0] = 0;
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    for (const next of neighbors(current, size)) {
      if (distances[next] === -1 && board[next] === color) {
        distances[next] = distances[current] + 1;
        queue.push(next);
      }
    }
  }
  return distances;
}

export function getRegionSize(board: number[], size: number) {
  return getRegionDistances(board, size).filter((distance) => distance >= 0).length;
}

/** Pinta a região dominada com `color`; ela passa a incluir as casas vizinhas dessa cor. */
export function floodBoard(board: number[], size: number, color: number) {
  if (board[0] === color) {
    return board;
  }
  const distances = getRegionDistances(board, size);
  return board.map((value, index) => (distances[index] >= 0 ? color : value));
}

export function isBoardFlooded(board: number[]) {
  return board.every((value) => value === board[0]);
}

/** Cores que encostam na região dominada (as únicas jogadas que fazem algo acontecer). */
export function getTouchingColors(board: number[], size: number) {
  const distances = getRegionDistances(board, size);
  const colors = new Set<number>();
  distances.forEach((distance, index) => {
    if (distance < 0) {
      return;
    }
    for (const next of neighbors(index, size)) {
      if (distances[next] < 0) {
        colors.add(board[next]);
      }
    }
  });
  return colors;
}

function countColors(board: number[]) {
  return new Set(board).size;
}

/**
 * Resolve o tabuleiro de forma gulosa, olhando duas jogadas à frente, e devolve quantas
 * jogadas usou. Não é o ótimo (o problema é NP-difícil), mas serve de régua para o limite.
 */
export function solveGreedy(initial: number[], size: number) {
  let board = initial;
  let moves = 0;
  const score = (candidate: number[]) => getRegionSize(candidate, size) - countColors(candidate) * 0.5;

  while (!isBoardFlooded(board)) {
    let bestBoard = board;
    let bestScore = -Infinity;
    for (const color of getTouchingColors(board, size)) {
      const next = floodBoard(board, size, color);
      // Uma jogada que acaba com uma cor do tabuleiro quase sempre vale a pena.
      let lookahead = score(next);
      if (!isBoardFlooded(next)) {
        for (const second of getTouchingColors(next, size)) {
          lookahead = Math.max(lookahead, score(floodBoard(next, size, second)));
        }
      } else {
        lookahead = Infinity;
      }
      const total = lookahead + score(next) * 0.01;
      if (total > bestScore) {
        bestScore = total;
        bestBoard = next;
      }
    }
    board = bestBoard;
    moves += 1;
    if (moves > initial.length) {
      break;
    }
  }
  return moves;
}

/** Limite de jogadas: o resultado da régua mais uma pequena folga. */
export function getMoveLimit(board: number[], size: number) {
  const solved = solveGreedy(board, size);
  return solved + Math.max(1, Math.round(solved * 0.08));
}
