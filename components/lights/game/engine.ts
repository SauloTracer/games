/**
 * Apague as luzes: o tabuleiro é uma lista de booleanos (true = luz acesa), linha por linha.
 * Tocar em uma casa inverte ela e as vizinhas de cima, baixo, esquerda e direita.
 *
 * Toda fase nasce de um tabuleiro apagado com toques aleatórios aplicados, então sempre tem
 * solução. O solucionador trata o jogo como um sistema linear em GF(2) (soma = XOR): cada
 * casa é uma variável "tocar ou não", e a ordem dos toques não importa.
 */
export type LightsBoard = boolean[];

export const MIN_BOARD_SIZE = 3;
export const MAX_BOARD_SIZE = 7;

export function createEmptyBoard(size: number): LightsBoard {
  return Array.from({ length: size * size }, () => false);
}

export function isBoardClear(board: LightsBoard) {
  return board.every((lit) => !lit);
}

export function countLit(board: LightsBoard) {
  return board.reduce((total, lit) => total + (lit ? 1 : 0), 0);
}

/** Índices afetados por um toque: a própria casa e as vizinhas ortogonais. */
export function affectedIndices(size: number, index: number) {
  const row = Math.floor(index / size);
  const col = index % size;
  const cells = [index];
  if (row > 0) cells.push(index - size);
  if (row < size - 1) cells.push(index + size);
  if (col > 0) cells.push(index - 1);
  if (col < size - 1) cells.push(index + 1);
  return cells;
}

export function pressCell(board: LightsBoard, size: number, index: number): LightsBoard {
  const next = [...board];
  for (const cell of affectedIndices(size, index)) {
    next[cell] = !next[cell];
  }
  return next;
}

export function applyPresses(board: LightsBoard, size: number, presses: boolean[]) {
  let next = board;
  presses.forEach((pressed, index) => {
    if (pressed) next = pressCell(next, size, index);
  });
  return next;
}

/**
 * Resolve o tabuleiro por eliminação de Gauss em GF(2).
 * Devolve o conjunto de toques com o menor número de casas que apaga tudo, ou null se não
 * houver solução (o que não acontece com fases geradas por `createPuzzle`).
 */
export function solveBoard(board: LightsBoard, size: number): boolean[] | null {
  const n = size * size;
  // Matriz aumentada: n linhas (uma por casa) e n + 1 colunas (toques + estado atual).
  const rows: number[][] = Array.from({ length: n }, (_, cell) => {
    const row = new Array<number>(n + 1).fill(0);
    for (const press of affectedIndices(size, cell)) {
      row[press] = 1; // a relação é simétrica: tocar em `press` afeta `cell`.
    }
    row[n] = board[cell] ? 1 : 0;
    return row;
  });

  const pivotColumns: number[] = [];
  let pivotRow = 0;
  for (let col = 0; col < n && pivotRow < n; col += 1) {
    let found = -1;
    for (let r = pivotRow; r < n; r += 1) {
      if (rows[r][col]) {
        found = r;
        break;
      }
    }
    if (found === -1) continue;
    [rows[pivotRow], rows[found]] = [rows[found], rows[pivotRow]];
    for (let r = 0; r < n; r += 1) {
      if (r !== pivotRow && rows[r][col]) {
        for (let c = col; c <= n; c += 1) rows[r][c] ^= rows[pivotRow][c];
      }
    }
    pivotColumns.push(col);
    pivotRow += 1;
  }

  // Linha 0 = 1 sobrando: estado sem solução.
  for (let r = pivotRow; r < n; r += 1) {
    if (rows[r][n]) return null;
  }

  const pivotSet = new Set(pivotColumns);
  const freeColumns = Array.from({ length: n }, (_, col) => col).filter((col) => !pivotSet.has(col));

  // Variáveis livres (só existem em tamanhos como 4x4 e 5x5): testa todas as combinações
  // e fica com a solução mais curta. No máximo 2^4 combinações até 7x7.
  let best: boolean[] | null = null;
  let bestCount = Infinity;
  for (let mask = 0; mask < 1 << freeColumns.length; mask += 1) {
    const presses = new Array<boolean>(n).fill(false);
    freeColumns.forEach((col, bit) => {
      presses[col] = Boolean(mask & (1 << bit));
    });
    pivotColumns.forEach((col, r) => {
      let value = rows[r][n];
      for (const free of freeColumns) {
        if (rows[r][free] && presses[free]) value ^= 1;
      }
      presses[col] = value === 1;
    });
    const count = presses.filter(Boolean).length;
    if (count < bestCount) {
      best = presses;
      bestCount = count;
    }
  }
  return best;
}

export function isSolvable(board: LightsBoard, size: number) {
  return solveBoard(board, size) !== null;
}

/** Menor número de toques que apaga o tabuleiro (0 se já está apagado). */
export function minimumMoves(board: LightsBoard, size: number) {
  const solution = solveBoard(board, size);
  return solution ? solution.filter(Boolean).length : null;
}

/** Uma casa da solução mais curta, para a dica. */
export function findHint(board: LightsBoard, size: number) {
  const solution = solveBoard(board, size);
  if (!solution) return null;
  const index = solution.indexOf(true);
  return index === -1 ? null : index;
}

/** Quantos toques, no mínimo, uma fase de cada tamanho deve pedir. */
export function minimumParFor(size: number) {
  return Math.max(3, Math.round((size * size) / 4));
}

/**
 * Cria uma fase com solução garantida: parte do tabuleiro apagado e aplica toques
 * aleatórios. Repete até a solução mais curta ter um tamanho mínimo, para a fase não
 * terminar em um ou dois toques.
 */
export function createPuzzle(size: number, random: () => number = Math.random) {
  const minPar = minimumParFor(size);
  let fallback: { board: LightsBoard; par: number } | null = null;

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const presses = Array.from({ length: size * size }, () => random() < 0.5);
    const board = applyPresses(createEmptyBoard(size), size, presses);
    const par = minimumMoves(board, size) ?? 0;
    if (par === 0) continue;
    if (par >= minPar) return { board, par };
    if (!fallback || par > fallback.par) fallback = { board, par };
  }

  if (fallback) return fallback;
  // Nunca deve chegar aqui, mas garante uma fase válida: um toque no centro.
  const board = pressCell(createEmptyBoard(size), size, Math.floor((size * size) / 2));
  return { board, par: 1 };
}
