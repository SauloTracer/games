import type { CellValue, TakuzuDifficulty, TakuzuPuzzle } from "@/components/takuzu/game/types";

/**
 * Motor do Binário (Takuzu).
 *
 * Regras: cada linha e coluna tem a mesma quantidade de 0 e 1, nunca há três símbolos iguais
 * seguidos e não existem duas linhas (ou duas colunas) iguais.
 *
 * O gerador monta uma grade completa e vai tirando casas enquanto o puzzle continua resolvível
 * só com dedução. Como toda dedução é forçada pelas regras, um puzzle resolvível assim tem
 * solução única. A dificuldade escolhe quais deduções o jogador vai precisar:
 * - fácil: trios e contagem;
 * - médio: também a regra de linhas diferentes;
 * - difícil: também "testar um valor e ver que ele quebra uma regra" (um passo à frente).
 */

export const BOARD_SIZES = [6, 8, 10, 12] as const;
export const DIFFICULTIES: TakuzuDifficulty[] = ["easy", "medium", "hard"];

type Grid = Int8Array;
type Level = 1 | 2 | 3;

const levelOf: Record<TakuzuDifficulty, Level> = { easy: 1, medium: 2, hard: 3 };

type Lines = { rows: number[][]; cols: number[][] };
const linesCache = new Map<number, Lines>();

function getLines(n: number): Lines {
  let lines = linesCache.get(n);
  if (!lines) {
    const rows = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c));
    const cols = Array.from({ length: n }, (_, c) => Array.from({ length: n }, (_, r) => r * n + c));
    lines = { rows, cols };
    linesCache.set(n, lines);
  }
  return lines;
}

/** Erro lançado internamente quando uma dedução contradiz outra. */
const CONTRADICTION = Symbol("contradiction");

function assign(grid: Grid, index: number, value: number) {
  const current = grid[index];
  if (current === -1) {
    grid[index] = value;
    return 1;
  }
  if (current !== value) {
    throw CONTRADICTION;
  }
  return 0;
}

/** Trios e contagem em uma linha. Devolve quantas casas foram preenchidas. */
function applyBasicRules(grid: Grid, line: number[]) {
  const n = line.length;
  const half = n / 2;
  let changes = 0;

  for (let i = 0; i < n - 1; i += 1) {
    const a = grid[line[i]];
    const b = grid[line[i + 1]];
    if (a !== -1 && a === b) {
      // Par igual: as vizinhas de fora precisam ser o contrário.
      if (i > 0) changes += assign(grid, line[i - 1], 1 - a);
      if (i + 2 < n) changes += assign(grid, line[i + 2], 1 - a);
    }
    if (i + 2 < n) {
      const c = grid[line[i + 2]];
      if (a !== -1 && a === c) {
        // Sanduíche: o meio precisa ser o contrário.
        changes += assign(grid, line[i + 1], 1 - a);
      }
    }
  }

  let zeros = 0;
  let ones = 0;
  for (const index of line) {
    if (grid[index] === 0) zeros += 1;
    else if (grid[index] === 1) ones += 1;
  }
  if (zeros > half || ones > half) {
    throw CONTRADICTION;
  }
  if (zeros + ones < n && (zeros === half || ones === half)) {
    const fillWith = zeros === half ? 1 : 0;
    for (const index of line) {
      if (grid[index] === -1) {
        grid[index] = fillWith;
        changes += 1;
      }
    }
  }
  return changes;
}

/** Linhas completas não podem se repetir; uma linha com duas casas livres não pode virar cópia de outra. */
function applyUniqueRule(grid: Grid, lines: number[][]) {
  const n = lines.length;
  const half = n / 2;
  let changes = 0;
  const complete: number[][] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    if (line.every((index) => grid[index] !== -1)) {
      const key = line.map((index) => grid[index]).join("");
      if (seen.has(key)) {
        throw CONTRADICTION;
      }
      seen.add(key);
      complete.push(line);
    }
  }
  if (!complete.length) {
    return 0;
  }

  for (const line of lines) {
    const empty: number[] = [];
    let zeros = 0;
    for (let k = 0; k < n; k += 1) {
      const value = grid[line[k]];
      if (value === -1) empty.push(k);
      else if (value === 0) zeros += 1;
    }
    if (empty.length !== 2 || zeros !== half - 1) {
      continue;
    }
    for (const other of complete) {
      let matches = true;
      for (let k = 0; k < n; k += 1) {
        const value = grid[line[k]];
        if (value !== -1 && value !== grid[other[k]]) {
          matches = false;
          break;
        }
      }
      if (matches) {
        // Completar igual à outra linha é proibido: as duas casas ficam invertidas.
        for (const k of empty) {
          changes += assign(grid, line[k], 1 - grid[other[k]]);
        }
        break;
      }
    }
  }
  return changes;
}

/** Aplica as regras do nível até nada mudar. Lança CONTRADICTION se a grade quebrar uma regra. */
function propagate(grid: Grid, n: number, level: Level) {
  const { rows, cols } = getLines(n);
  for (;;) {
    let changes = 0;
    for (const line of rows) changes += applyBasicRules(grid, line);
    for (const line of cols) changes += applyBasicRules(grid, line);
    if (level >= 2) {
      changes += applyUniqueRule(grid, rows);
      changes += applyUniqueRule(grid, cols);
    }
    if (changes === 0) {
      if (level < 2 && grid.indexOf(-1) === -1) {
        // O nível 1 não usa linhas repetidas para deduzir, mas uma grade completa com
        // repetição continua inválida.
        applyUniqueRule(grid, rows);
        applyUniqueRule(grid, cols);
      }
      return;
    }
  }
}

function tryPropagate(grid: Grid, n: number, level: Level) {
  try {
    propagate(grid, n, level);
    return true;
  } catch (error) {
    if (error === CONTRADICTION) return false;
    throw error;
  }
}

/** Nível 3: testa cada casa livre; se um valor leva a contradição, a casa fica com o outro. */
function lookahead(grid: Grid, n: number) {
  for (;;) {
    let progressed = false;
    for (let index = 0; index < grid.length; index += 1) {
      if (grid[index] !== -1) continue;
      for (const value of [0, 1]) {
        const probe = grid.slice();
        probe[index] = value;
        if (!tryPropagate(probe, n, 2)) {
          assign(grid, index, 1 - value);
          propagate(grid, n, 2);
          progressed = true;
          break;
        }
      }
    }
    if (!progressed || grid.indexOf(-1) === -1) {
      return;
    }
  }
}

/** Resolve só com dedução do nível dado. Devolve a grade (talvez incompleta) ou null se houver contradição. */
function deduce(grid: Grid, n: number, level: Level): Grid | null {
  const work = grid.slice();
  try {
    propagate(work, n, level);
    if (level === 3 && work.indexOf(-1) !== -1) {
      lookahead(work, n);
    }
    return work;
  } catch (error) {
    if (error === CONTRADICTION) return null;
    throw error;
  }
}

function shuffle<T>(items: T[], random: () => number) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Grade completa e válida, sorteada por busca com retrocesso. */
export function generateSolution(n: number, random: () => number = Math.random): Grid {
  const search = (grid: Grid): Grid | null => {
    if (!tryPropagate(grid, n, 2)) return null;
    const index = grid.indexOf(-1);
    if (index === -1) return grid;
    const first = random() < 0.5 ? 0 : 1;
    for (const value of [first, 1 - first]) {
      const next = grid.slice();
      next[index] = value;
      const solved = search(next);
      if (solved) return solved;
    }
    return null;
  };

  for (;;) {
    const solved = search(new Int8Array(n * n).fill(-1));
    if (solved) return solved;
  }
}

/**
 * Gera um puzzle com solução única que se resolve com as deduções da dificuldade. No médio e no
 * difícil, tenta algumas vezes até achar um que realmente precise da dedução do nível.
 */
export function generatePuzzle(n: number, difficulty: TakuzuDifficulty, random: () => number = Math.random): TakuzuPuzzle {
  const level = levelOf[difficulty];
  let puzzle = carvePuzzle(n, difficulty, level, random);
  for (let attempt = 0; level > 1 && attempt < 4; attempt += 1) {
    const easier = deduce(new Int8Array(puzzle.givens), n, (level - 1) as Level);
    if (easier && easier.indexOf(-1) !== -1) break;
    puzzle = carvePuzzle(n, difficulty, level, random);
  }
  return puzzle;
}

function carvePuzzle(n: number, difficulty: TakuzuDifficulty, level: Level, random: () => number): TakuzuPuzzle {
  const solution = generateSolution(n, random);
  const givens = solution.slice();
  const order = shuffle(Array.from({ length: n * n }, (_, i) => i), random);

  for (const index of order) {
    const value = givens[index];
    givens[index] = -1;
    const solved = deduce(givens, n, level);
    if (!solved || solved.indexOf(-1) !== -1) {
      givens[index] = value;
    }
  }

  return {
    size: n,
    difficulty,
    givens: Array.from(givens) as CellValue[],
    solution: Array.from(solution) as (0 | 1)[],
  };
}

/** Confere se a grade está completa e cumpre as três regras. */
export function isSolvedGrid(cells: CellValue[], n: number) {
  if (cells.length !== n * n || cells.includes(-1)) return false;
  return findConflicts(cells, n).size === 0;
}

/**
 * Casas que quebram alguma regra agora: trios, excesso de um símbolo numa linha ou coluna e
 * linhas ou colunas completas repetidas. Não usa a solução, só as regras.
 */
export function findConflicts(cells: CellValue[], n: number) {
  const { rows, cols } = getLines(n);
  const half = n / 2;
  const conflicts = new Set<number>();

  for (const group of [rows, cols]) {
    const completeKeys = new Map<string, number[][]>();
    for (const line of group) {
      for (let i = 0; i + 2 < n; i += 1) {
        const a = cells[line[i]];
        if (a !== -1 && a === cells[line[i + 1]] && a === cells[line[i + 2]]) {
          conflicts.add(line[i]).add(line[i + 1]).add(line[i + 2]);
        }
      }
      for (const value of [0, 1] as const) {
        const same = line.filter((index) => cells[index] === value);
        if (same.length > half) same.forEach((index) => conflicts.add(index));
      }
      if (line.every((index) => cells[index] !== -1)) {
        const key = line.map((index) => cells[index]).join("");
        completeKeys.set(key, [...(completeKeys.get(key) ?? []), line]);
      }
    }
    for (const repeated of completeKeys.values()) {
      if (repeated.length > 1) repeated.flat().forEach((index) => conflicts.add(index));
    }
  }
  return conflicts;
}

/**
 * Dica: uma casa livre que dá para deduzir a partir das casas certas que o jogador já marcou,
 * usando a dedução mais simples possível. Se nenhuma sair por dedução, qualquer casa livre.
 */
export function findHintCell(cells: CellValue[], solution: (0 | 1)[], n: number) {
  const known = new Int8Array(cells.map((value, index) => (value === solution[index] ? value : -1)));
  for (const level of [1, 2, 3] as Level[]) {
    const solved = deduce(known, n, level);
    if (!solved) break;
    for (let index = 0; index < solved.length; index += 1) {
      if (cells[index] === -1 && solved[index] !== -1) return index;
    }
  }
  const empty = cells.map((value, index) => (value === -1 ? index : -1)).filter((index) => index !== -1);
  return empty.length ? empty[0] : null;
}
