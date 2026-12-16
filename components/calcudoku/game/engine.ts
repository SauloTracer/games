import type { Cage, CageOperation, CalcudokuDifficulty, CalcudokuPuzzle } from "@/components/calcudoku/game/types";

type Random = () => number;

type DifficultyProfile = {
  size: number;
  /** Pesos dos tamanhos de gaiola, a partir de 1 casa. */
  cageSizeWeights: number[];
  /** Operações permitidas. */
  operations: Exclude<CageOperation, "=">[];
};

export const difficultyProfiles: Record<CalcudokuDifficulty, DifficultyProfile> = {
  easy: { size: 4, cageSizeWeights: [1, 6, 3], operations: ["+", "-"] },
  medium: { size: 5, cageSizeWeights: [1, 6, 4], operations: ["+", "-", "*", "/"] },
  hard: { size: 6, cageSizeWeights: [0.5, 5, 4, 1.5], operations: ["+", "-", "*", "/"] },
  expert: { size: 7, cageSizeWeights: [0.3, 4, 4, 2.5], operations: ["+", "-", "*", "/"] },
};

export const difficulties: CalcudokuDifficulty[] = ["easy", "medium", "hard", "expert"];

function shuffle<T>(items: T[], random: Random) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [next[index], next[other]] = [next[other], next[index]];
  }
  return next;
}

function pickWeighted(weights: number[], random: Random) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = random() * total;
  for (let index = 0; index < weights.length; index += 1) {
    roll -= weights[index];
    if (roll < 0) {
      return index;
    }
  }
  return weights.length - 1;
}

/** Quadrado latino aleatório: base cíclica com linhas, colunas e símbolos embaralhados. */
export function createLatinSquare(size: number, random: Random = Math.random) {
  const rows = shuffle(Array.from({ length: size }, (_, index) => index), random);
  const cols = shuffle(Array.from({ length: size }, (_, index) => index), random);
  const symbols = shuffle(Array.from({ length: size }, (_, index) => index + 1), random);
  const grid: number[] = new Array(size * size);
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      grid[row * size + col] = symbols[(rows[row] + cols[col]) % size];
    }
  }
  return grid;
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

/** Divide o tabuleiro em regiões conectadas. */
function partitionCells(size: number, weights: number[], random: Random) {
  const owner = new Array<number>(size * size).fill(-1);
  const groups: number[][] = [];
  for (const start of shuffle(Array.from({ length: size * size }, (_, index) => index), random)) {
    if (owner[start] !== -1) {
      continue;
    }
    const target = pickWeighted(weights, random) + 1;
    const group = [start];
    owner[start] = groups.length;
    while (group.length < target) {
      const frontier = group.flatMap((cell) => neighbors(cell, size)).filter((cell) => owner[cell] === -1);
      if (!frontier.length) {
        break;
      }
      const next = frontier[Math.floor(random() * frontier.length)];
      owner[next] = groups.length;
      group.push(next);
    }
    groups.push(group.sort((a, b) => a - b));
  }
  return groups;
}

function chooseCage(cells: number[], solution: number[], operations: DifficultyProfile["operations"], random: Random): Cage {
  const values = cells.map((cell) => solution[cell]);
  if (cells.length === 1) {
    return { cells, operation: "=", target: values[0] };
  }
  if (cells.length === 2) {
    const high = Math.max(...values);
    const low = Math.min(...values);
    const options: Array<[CageOperation, number, number]> = [];
    if (operations.includes("/") && high % low === 0 && high !== low) options.push(["/", high / low, 4]);
    if (operations.includes("-")) options.push(["-", high - low, 3]);
    if (operations.includes("*")) options.push(["*", high * low, 1.5]);
    options.push(["+", high + low, 1.5]);
    const [operation, target] = options[pickWeighted(options.map((option) => option[2]), random)];
    return { cells, operation, target };
  }
  const sum = values.reduce((total, value) => total + value, 0);
  const product = values.reduce((total, value) => total * value, 1);
  const useProduct = operations.includes("*") && product <= 2000 && random() < 0.45;
  return useProduct ? { cells, operation: "*", target: product } : { cells, operation: "+", target: sum };
}

export function cageMatches(operation: CageOperation, target: number, values: number[]) {
  switch (operation) {
    case "=":
      return values[0] === target;
    case "+":
      return values.reduce((total, value) => total + value, 0) === target;
    case "*":
      return values.reduce((total, value) => total * value, 1) === target;
    case "-":
      return Math.abs(values[0] - values[1]) === target;
    case "/": {
      const high = Math.max(values[0], values[1]);
      const low = Math.min(values[0], values[1]);
      return high % low === 0 && high / low === target;
    }
  }
}

/** Todas as combinações de valores que fecham a conta da gaiola sem repetir número na mesma linha/coluna. */
function cageTuples(cage: Cage, size: number) {
  const { cells } = cage;
  const tuples: number[][] = [];
  const current: number[] = [];
  const walk = (position: number) => {
    if (position === cells.length) {
      if (cageMatches(cage.operation, cage.target, current)) {
        tuples.push([...current]);
      }
      return;
    }
    const cell = cells[position];
    for (let value = 1; value <= size; value += 1) {
      let clash = false;
      for (let previous = 0; previous < position; previous += 1) {
        const other = cells[previous];
        const sameLine = Math.floor(other / size) === Math.floor(cell / size) || other % size === cell % size;
        if (sameLine && current[previous] === value) {
          clash = true;
          break;
        }
      }
      if (clash) continue;
      current[position] = value;
      walk(position + 1);
    }
  };
  walk(0);
  return tuples;
}

function popcount(mask: number) {
  let count = 0;
  let rest = mask;
  while (rest) {
    rest &= rest - 1;
    count += 1;
  }
  return count;
}

/**
 * Procura até `limit` soluções. Em cada passo, filtra as combinações de cada gaiola pelo que
 * já está preenchido e pelas linhas/colunas, e continua pela casa com menos opções.
 */
export function solvePuzzle(size: number, cages: Cage[], limit = 2) {
  const total = size * size;
  const grid = new Array<number>(total).fill(0);
  const rowMask = new Array<number>(size).fill(0);
  const colMask = new Array<number>(size).fill(0);
  const tuples = cages.map((cage) => cageTuples(cage, size));
  const solutions: number[][] = [];
  const allowed = new Array<number>(total);

  const search = (): boolean => {
    allowed.fill(0);
    for (let cageIndex = 0; cageIndex < cages.length; cageIndex += 1) {
      const cells = cages[cageIndex].cells;
      let any = false;
      for (const tuple of tuples[cageIndex]) {
        let ok = true;
        for (let position = 0; position < cells.length; position += 1) {
          const cell = cells[position];
          const value = tuple[position];
          if (grid[cell]) {
            if (grid[cell] !== value) {
              ok = false;
              break;
            }
          } else {
            const bit = 1 << value;
            if (rowMask[Math.floor(cell / size)] & bit || colMask[cell % size] & bit) {
              ok = false;
              break;
            }
          }
        }
        if (!ok) continue;
        any = true;
        for (let position = 0; position < cells.length; position += 1) {
          allowed[cells[position]] |= 1 << tuple[position];
        }
      }
      if (!any) return false;
    }

    let best = -1;
    let bestCount = Infinity;
    for (let cell = 0; cell < total; cell += 1) {
      if (grid[cell]) continue;
      const count = popcount(allowed[cell]);
      if (count === 0) return false;
      if (count < bestCount) {
        best = cell;
        bestCount = count;
        if (count === 1) break;
      }
    }

    if (best === -1) {
      solutions.push([...grid]);
      return solutions.length >= limit;
    }

    const row = Math.floor(best / size);
    const col = best % size;
    // `allowed` é recalculado nas chamadas filhas, então guarda as opções desta casa antes.
    const options = allowed[best];
    for (let value = 1; value <= size; value += 1) {
      const bit = 1 << value;
      if (!(options & bit)) continue;
      grid[best] = value;
      rowMask[row] |= bit;
      colMask[col] |= bit;
      const done = search();
      grid[best] = 0;
      rowMask[row] &= ~bit;
      colMask[col] &= ~bit;
      if (done) return true;
    }
    return false;
  };

  search();
  return solutions;
}

/** Componentes conectados de um conjunto de casas. */
function connectedGroups(cells: number[], size: number) {
  const remaining = new Set(cells);
  const groups: number[][] = [];
  for (const start of cells) {
    if (!remaining.has(start)) continue;
    const group: number[] = [];
    const stack = [start];
    remaining.delete(start);
    while (stack.length) {
      const cell = stack.pop()!;
      group.push(cell);
      for (const next of neighbors(cell, size)) {
        if (remaining.has(next)) {
          remaining.delete(next);
          stack.push(next);
        }
      }
    }
    groups.push(group.sort((a, b) => a - b));
  }
  return groups;
}

const LAYOUT_ATTEMPTS = 12;

/**
 * Gera um Calcudoku com solução única. Tenta alguns desenhos de gaiolas; se nenhum fechar,
 * pega o último e vai tirando de sua gaiola uma casa ambígua (vira número dado) até sobrar
 * uma solução só — isso sempre termina.
 */
export function generatePuzzle(difficulty: CalcudokuDifficulty, random: Random = Math.random): CalcudokuPuzzle {
  const profile = difficultyProfiles[difficulty];
  const { size } = profile;
  const solution = createLatinSquare(size, random);
  let cages: Cage[] = [];

  for (let attempt = 0; attempt < LAYOUT_ATTEMPTS; attempt += 1) {
    cages = partitionCells(size, profile.cageSizeWeights, random).map((cells) =>
      chooseCage(cells, solution, profile.operations, random),
    );
    if (solvePuzzle(size, cages, 2).length === 1) {
      return { size, cages: sortCages(cages), solution };
    }
  }

  for (;;) {
    const found = solvePuzzle(size, cages, 2);
    const other = found.find((candidate) => candidate.some((value, index) => value !== solution[index]));
    if (!other) {
      return { size, cages: sortCages(cages), solution };
    }
    const differing = other.map((value, index) => (value !== solution[index] ? index : -1)).filter((index) => index >= 0);
    const cell = differing[Math.floor(random() * differing.length)];
    const cageIndex = cages.findIndex((cage) => cage.cells.includes(cell));
    const rest = cages[cageIndex].cells.filter((index) => index !== cell);
    const replacement = [
      chooseCage([cell], solution, profile.operations, random),
      ...connectedGroups(rest, size).map((group) => chooseCage(group, solution, profile.operations, random)),
    ];
    cages = [...cages.slice(0, cageIndex), ...replacement, ...cages.slice(cageIndex + 1)];
  }
}

function sortCages(cages: Cage[]) {
  return [...cages].sort((left, right) => left.cells[0] - right.cells[0]);
}

export const operationSymbol: Record<CageOperation, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  "=": "",
};

export function cageLabel(cage: Cage) {
  return `${cage.target}${operationSymbol[cage.operation]}`;
}

/** Para cada casa, o índice da sua gaiola. */
export function buildCageMap(puzzle: CalcudokuPuzzle) {
  const map = new Array<number>(puzzle.size * puzzle.size).fill(-1);
  puzzle.cages.forEach((cage, index) => {
    for (const cell of cage.cells) map[cell] = index;
  });
  return map;
}

/** Casas com número repetido na linha ou na coluna. */
export function findConflicts(values: number[], size: number) {
  const conflicts = new Set<number>();
  for (let line = 0; line < size; line += 1) {
    const rowSeen = new Map<number, number>();
    const colSeen = new Map<number, number>();
    for (let step = 0; step < size; step += 1) {
      const rowCell = line * size + step;
      const colCell = step * size + line;
      for (const [cell, seen] of [[rowCell, rowSeen], [colCell, colSeen]] as const) {
        const value = values[cell];
        if (!value) continue;
        const previous = seen.get(value);
        if (previous !== undefined) {
          conflicts.add(previous);
          conflicts.add(cell);
        } else {
          seen.set(value, cell);
        }
      }
    }
  }
  return conflicts;
}

/** Gaiolas completas cuja conta não fecha. */
export function findBrokenCages(values: number[], puzzle: CalcudokuPuzzle) {
  const broken = new Set<number>();
  puzzle.cages.forEach((cage, index) => {
    const cageValues = cage.cells.map((cell) => values[cell]);
    if (cageValues.every(Boolean) && !cageMatches(cage.operation, cage.target, cageValues)) {
      broken.add(index);
    }
  });
  return broken;
}

export function isSolved(values: number[], puzzle: CalcudokuPuzzle) {
  return (
    values.every(Boolean) &&
    findConflicts(values, puzzle.size).size === 0 &&
    findBrokenCages(values, puzzle).size === 0
  );
}
