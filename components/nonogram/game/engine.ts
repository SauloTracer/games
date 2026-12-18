import type { CellState, NonogramPuzzle, NonogramSize } from "@/components/nonogram/game/types";

/**
 * Lógica do Nonograma (Picross).
 *
 * Os puzzles são gerados a partir de uma semente: sorteamos uma figura e só aceitamos as que
 * um resolvedor linha a linha consegue completar sozinho. Isso garante solução única e que
 * ela pode ser encontrada só com dedução, sem chute.
 */

export const NONOGRAM_SIZES: NonogramSize[] = [5, 10, 15];

/** Gerador pseudoaleatório pequeno e determinístico (mulberry32). */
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

/** "2026-12-16" → semente estável para o desafio do dia. */
export function seedFromDate(date: string) {
  let hash = 2166136261;
  for (const char of `nonogram:${date}`) {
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

/** Pistas de uma linha: tamanhos dos blocos pintados em ordem. Linha vazia → [0]. */
export function lineClues(line: ArrayLike<boolean>) {
  const clues: number[] = [];
  let run = 0;
  for (let index = 0; index < line.length; index += 1) {
    if (line[index]) {
      run += 1;
    } else if (run > 0) {
      clues.push(run);
      run = 0;
    }
  }
  if (run > 0) {
    clues.push(run);
  }
  return clues.length ? clues : [0];
}

export function getRow<T>(cells: T[], size: number, row: number) {
  return cells.slice(row * size, row * size + size);
}

export function getColumn<T>(cells: T[], size: number, col: number) {
  return Array.from({ length: size }, (_, row) => cells[row * size + col]);
}

/** Estado de uma casa durante a resolução: -1 desconhecida, 0 vazia, 1 pintada. */
type Known = -1 | 0 | 1;

/**
 * Resolve uma linha: dado o que já se sabe, devolve o que é forçado em todas as
 * disposições válidas dos blocos (ou null se nenhuma disposição serve).
 * Programação dinâmica em O(n² · k), rápida para linhas de até 15 casas.
 */
export function solveLine(clues: number[], known: Known[]): Known[] | null {
  const blocks = clues[0] === 0 ? [] : clues;
  const n = known.length;
  const k = blocks.length;

  // Prefixo de casas sabidamente vazias/pintadas para testar intervalos em O(1).
  const emptyPrefix = new Array<number>(n + 1).fill(0);
  const filledPrefix = new Array<number>(n + 1).fill(0);
  for (let index = 0; index < n; index += 1) {
    emptyPrefix[index + 1] = emptyPrefix[index] + (known[index] === 0 ? 1 : 0);
    filledPrefix[index + 1] = filledPrefix[index] + (known[index] === 1 ? 1 : 0);
  }
  const noEmptyIn = (from: number, to: number) => emptyPrefix[to] - emptyPrefix[from] === 0;
  const noFilledIn = (from: number, to: number) => filledPrefix[to] - filledPrefix[from] === 0;

  // fits[i][j]: as casas i..n-1 aceitam os blocos j..k-1.
  const fits: boolean[][] = Array.from({ length: n + 2 }, () => new Array<boolean>(k + 1).fill(false));
  for (let i = n; i >= 0; i -= 1) {
    fits[i][k] = noFilledIn(i, n);
  }
  for (let j = k - 1; j >= 0; j -= 1) {
    for (let i = n - 1; i >= 0; i -= 1) {
      let ok = false;
      // Opção 1: casa i fica vazia.
      if (known[i] !== 1 && fits[i + 1][j]) {
        ok = true;
      }
      // Opção 2: bloco j começa em i.
      const end = i + blocks[j];
      if (!ok && end <= n && noEmptyIn(i, end)) {
        if (end === n) {
          ok = j === k - 1;
        } else if (known[end] !== 1) {
          ok = fits[end + 1][j + 1];
        }
      }
      fits[i][j] = ok;
    }
  }
  if (!fits[0][0]) {
    return null;
  }

  // Percorre para frente marcando o que cada casa pode ser em alguma disposição válida.
  const canEmpty = new Array<boolean>(n).fill(false);
  const canFill = new Array<boolean>(n).fill(false);
  // reach[i][j]: é possível chegar à casa i tendo colocado j blocos (com as casas antes de i resolvidas).
  const reach: boolean[][] = Array.from({ length: n + 2 }, () => new Array<boolean>(k + 1).fill(false));
  reach[0][0] = true;
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= k; j += 1) {
      if (!reach[i][j] || !fits[i][j]) {
        continue;
      }
      if (known[i] !== 1 && fits[i + 1][j]) {
        canEmpty[i] = true;
        reach[i + 1][j] = true;
      }
      if (j < k) {
        const end = i + blocks[j];
        if (end <= n && noEmptyIn(i, end)) {
          if (end === n) {
            if (j === k - 1) {
              for (let c = i; c < end; c += 1) canFill[c] = true;
              reach[n][k] = true;
            }
          } else if (known[end] !== 1 && fits[end + 1][j + 1]) {
            for (let c = i; c < end; c += 1) canFill[c] = true;
            canEmpty[end] = true;
            reach[end + 1][j + 1] = true;
          }
        }
      }
    }
  }

  return known.map((_, index) => {
    if (canFill[index] && !canEmpty[index]) return 1;
    if (canEmpty[index] && !canFill[index]) return 0;
    return -1;
  });
}

/**
 * Tenta resolver o puzzle só com dedução linha a linha.
 * Devolve quantas casas ficaram sem resposta (0 = resolvido sem chute, solução única).
 */
export function solveByLines(size: number, rowClues: number[][], colClues: number[][]) {
  const grid = new Array<Known>(size * size).fill(-1);
  const dirtyRows = new Set<number>(Array.from({ length: size }, (_, index) => index));
  const dirtyCols = new Set<number>(Array.from({ length: size }, (_, index) => index));

  while (dirtyRows.size || dirtyCols.size) {
    for (const row of [...dirtyRows]) {
      dirtyRows.delete(row);
      const line = getRow(grid, size, row);
      const solved = solveLine(rowClues[row], line);
      if (!solved) return { unknown: -1, grid };
      solved.forEach((value, col) => {
        if (value !== -1 && line[col] === -1) {
          grid[row * size + col] = value;
          dirtyCols.add(col);
        }
      });
    }
    for (const col of [...dirtyCols]) {
      dirtyCols.delete(col);
      const line = getColumn(grid, size, col);
      const solved = solveLine(colClues[col], line);
      if (!solved) return { unknown: -1, grid };
      solved.forEach((value, row) => {
        if (value !== -1 && line[row] === -1) {
          grid[row * size + col] = value;
          dirtyRows.add(row);
        }
      });
    }
  }

  return { unknown: grid.filter((value) => value === -1).length, grid };
}

function buildClues(solution: boolean[], size: number) {
  const rowClues = Array.from({ length: size }, (_, row) => lineClues(getRow(solution, size, row)));
  const colClues = Array.from({ length: size }, (_, col) => lineClues(getColumn(solution, size, col)));
  return { rowClues, colClues };
}

/** Quanto da grade fica pintado: tabuleiros pequenos um pouco mais cheios. */
const FILL_RATIO: Record<NonogramSize, number> = { 5: 0.6, 10: 0.58, 15: 0.56 };

/** Gera um puzzle com solução única e resolvível sem chute, sempre o mesmo para a mesma semente. */
export function generatePuzzle(size: NonogramSize, seed: number, daily: string | null = null): NonogramPuzzle {
  const random = createRandom(seed);
  for (let attempt = 0; attempt < 500; attempt += 1) {
    const ratio = FILL_RATIO[size] + (random() - 0.5) * 0.08;
    const solution = Array.from({ length: size * size }, () => random() < ratio);
    const { rowClues, colClues } = buildClues(solution, size);
    // Sem linhas ou colunas totalmente vazias: deixam o tabuleiro sem graça.
    if (rowClues.some((clue) => clue[0] === 0) || colClues.some((clue) => clue[0] === 0)) {
      continue;
    }
    if (solveByLines(size, rowClues, colClues).unknown === 0) {
      return { size, solution, rowClues, colClues, seed, daily };
    }
  }
  // Na prática nunca chega aqui; por segurança, uma grade toda pintada é trivial e única.
  const solution = new Array<boolean>(size * size).fill(true);
  return { size, solution, ...buildClues(solution, size), seed, daily };
}

export function createEmptyCells(size: number): CellState[] {
  return new Array<CellState>(size * size).fill(0);
}

/** Vitória: as casas pintadas são exatamente as da solução (marcas X não contam). */
export function isSolved(puzzle: NonogramPuzzle, cells: CellState[]) {
  return puzzle.solution.every((filled, index) => filled === (cells[index] === 1));
}

/** A linha do jogador já forma exatamente os blocos pedidos pela pista. */
export function lineMatchesClues(cells: CellState[], clues: number[]) {
  const current = lineClues(cells.map((value) => value === 1));
  return current.length === clues.length && current.every((value, index) => value === clues[index]);
}

/**
 * Para cada número da pista, diz se o bloco correspondente já está fechado. Só marca os
 * blocos encostados nas bordas que estão delimitados (por X ou pela borda), ou todos quando
 * a linha inteira bate com a pista. Ajuda o jogador sem entregar a resposta.
 */
export function completedClueParts(cells: CellState[], clues: number[]) {
  const done = clues.map(() => false);
  if (clues[0] === 0) {
    return [!cells.some((value) => value === 1)];
  }
  if (lineMatchesClues(cells, clues)) {
    return clues.map(() => true);
  }

  const scan = (indices: number[], clueOrder: number[]) => {
    let position = 0;
    for (const clueIndex of clueOrder) {
      // Pula casas marcadas com X.
      while (position < indices.length && cells[indices[position]] === 2) position += 1;
      let run = 0;
      while (position + run < indices.length && cells[indices[position + run]] === 1) run += 1;
      const closed = position + run === indices.length || cells[indices[position + run]] === 2;
      if (run === 0 || !closed || run !== clues[clueIndex]) {
        return;
      }
      done[clueIndex] = true;
      position += run;
    }
  };

  const forward = cells.map((_, index) => index);
  scan(forward, clues.map((_, index) => index));
  scan([...forward].reverse(), clues.map((_, index) => index).reverse());
  return done;
}
