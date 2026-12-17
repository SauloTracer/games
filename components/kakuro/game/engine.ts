import type { KakuroCell, KakuroPuzzle, KakuroRun } from "./types";

/** Máscara de bits dos dígitos: bit d (1..9) ligado = dígito d presente. */
export const ALL_DIGITS = 0b1111111110;

export function digitBit(digit: number) {
  return 1 << digit;
}

export function maskToDigits(mask: number) {
  const digits: number[] = [];
  for (let digit = 1; digit <= 9; digit += 1) {
    if (mask & (1 << digit)) {
      digits.push(digit);
    }
  }
  return digits;
}

export function popcount(mask: number) {
  let count = 0;
  let value = mask;
  while (value) {
    value &= value - 1;
    count += 1;
  }
  return count;
}

// allowed[used][k][s]: dígitos (fora de `used`) que aparecem em alguma combinação de k dígitos
// distintos, também fora de `used`, somando s. -1 = ainda não calculado.
const SUMS = 46;
const allowedMemo = new Int16Array(512 * 10 * SUMS).fill(-1);

/**
 * Dígitos possíveis para uma casa de uma sequência que ainda precisa de `count` dígitos somando
 * `sum`, sem repetir os dígitos de `usedMask` (máscara 1<<d, como em `digitBit`).
 */
export function allowedDigits(count: number, sum: number, usedMask: number): number {
  if (count <= 0 || sum <= 0 || sum >= SUMS || count > 9) {
    return 0;
  }
  const used = (usedMask >> 1) & 511;
  const key = (used * 10 + count) * SUMS + sum;
  const cached = allowedMemo[key];
  if (cached !== -1) {
    return cached;
  }
  let result = 0;
  for (let digit = 1; digit <= 9 && digit <= sum; digit += 1) {
    const bit = 1 << digit;
    if (usedMask & bit) {
      continue;
    }
    if (count === 1) {
      if (digit === sum) {
        result |= bit;
      }
    } else if (allowedDigits(count - 1, sum - digit, usedMask | bit) !== 0) {
      result |= bit;
    }
  }
  allowedMemo[key] = result;
  return result;
}

/** Todas as combinações (em ordem crescente) de `count` dígitos distintos que somam `sum`. */
export function combinations(count: number, sum: number): number[][] {
  const result: number[][] = [];
  const walk = (start: number, left: number, remaining: number, picked: number[]) => {
    if (left === 0) {
      if (remaining === 0) {
        result.push([...picked]);
      }
      return;
    }
    for (let digit = start; digit <= 9 && digit <= remaining; digit += 1) {
      picked.push(digit);
      walk(digit + 1, left - 1, remaining - digit, picked);
      picked.pop();
    }
  };
  walk(1, count, sum, []);
  return result;
}

/**
 * Monta as sequências e os índices auxiliares a partir das casas. As somas vêm das pistas das
 * casas pretas.
 */
export function buildPuzzle(rows: number, cols: number, cells: KakuroCell[]): KakuroPuzzle {
  const runs: KakuroRun[] = [];
  const acrossRunOf = new Array<number>(cells.length).fill(-1);
  const downRunOf = new Array<number>(cells.length).fill(-1);

  for (let index = 0; index < cells.length; index += 1) {
    const cell = cells[index];
    if (cell.kind !== "block") {
      continue;
    }
    const row = Math.floor(index / cols);
    const col = index % cols;
    if (cell.across !== null) {
      const runCells: number[] = [];
      for (let c = col + 1; c < cols && cells[row * cols + c].kind === "entry"; c += 1) {
        runCells.push(row * cols + c);
      }
      runCells.forEach((cellIndex) => (acrossRunOf[cellIndex] = runs.length));
      runs.push({ direction: "across", sum: cell.across, cells: runCells });
    }
    if (cell.down !== null) {
      const runCells: number[] = [];
      for (let r = row + 1; r < rows && cells[r * cols + col].kind === "entry"; r += 1) {
        runCells.push(r * cols + col);
      }
      runCells.forEach((cellIndex) => (downRunOf[cellIndex] = runs.length));
      runs.push({ direction: "down", sum: cell.down, cells: runCells });
    }
  }

  return { rows, cols, cells, runs, acrossRunOf, downRunOf };
}

/**
 * Procura até `limit` soluções do puzzle (2 basta para saber se a solução é única).
 * Busca com retrocesso escolhendo sempre a casa com menos dígitos possíveis. Se passar de
 * `maxNodes` passos, desiste e devolve `null`.
 */
export function findSolutions(puzzle: KakuroPuzzle, limit = 2, maxNodes = Infinity): number[][] | null {
  const entries: number[] = [];
  puzzle.cells.forEach((cell, index) => {
    if (cell.kind === "entry") {
      entries.push(index);
    }
  });
  const runCount = puzzle.runs.length;
  const runUsed = new Int32Array(runCount);
  const runSum = new Int32Array(runCount);
  const runFilled = new Int32Array(runCount);
  const value = new Int8Array(puzzle.cells.length);
  const found: number[][] = [];
  let nodes = 0;

  const runAllowed = (run: number) => {
    const { sum, cells } = puzzle.runs[run];
    return allowedDigits(cells.length - runFilled[run], sum - runSum[run], runUsed[run]);
  };

  const search = (left: number): void => {
    if (left === 0) {
      found.push(Array.from(value));
      return;
    }
    nodes += 1;
    if (nodes > maxNodes) {
      return;
    }
    let bestCell = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (const index of entries) {
      if (value[index]) {
        continue;
      }
      const mask = runAllowed(puzzle.acrossRunOf[index]) & runAllowed(puzzle.downRunOf[index]);
      if (mask === 0) {
        return;
      }
      const count = popcount(mask);
      if (count < bestCount) {
        bestCount = count;
        bestMask = mask;
        bestCell = index;
        if (count === 1) {
          break;
        }
      }
    }
    const across = puzzle.acrossRunOf[bestCell];
    const down = puzzle.downRunOf[bestCell];
    for (let digit = 1; digit <= 9; digit += 1) {
      const bit = 1 << digit;
      if (!(bestMask & bit)) {
        continue;
      }
      value[bestCell] = digit;
      runUsed[across] |= bit;
      runUsed[down] |= bit;
      runSum[across] += digit;
      runSum[down] += digit;
      runFilled[across] += 1;
      runFilled[down] += 1;
      search(left - 1);
      value[bestCell] = 0;
      runUsed[across] &= ~bit;
      runUsed[down] &= ~bit;
      runSum[across] -= digit;
      runSum[down] -= digit;
      runFilled[across] -= 1;
      runFilled[down] -= 1;
      if (found.length >= limit || nodes > maxNodes) {
        return;
      }
    }
  };

  search(entries.length);
  return nodes > maxNodes ? null : found;
}

export function countSolutions(puzzle: KakuroPuzzle, limit = 2): number {
  return findSolutions(puzzle, limit)?.length ?? 0;
}

/** Situação de uma sequência na jogada atual. */
export type RunStatus = "open" | "correct" | "wrong";

export function runStatus(run: KakuroRun, values: number[]): RunStatus {
  let sum = 0;
  let used = 0;
  let complete = true;
  for (const index of run.cells) {
    const digit = values[index];
    if (!digit) {
      complete = false;
      continue;
    }
    if (used & (1 << digit)) {
      return "wrong";
    }
    used |= 1 << digit;
    sum += digit;
  }
  if (sum > run.sum) {
    return "wrong";
  }
  if (!complete) {
    return "open";
  }
  return sum === run.sum ? "correct" : "wrong";
}

/**
 * Casas em conflito: dígito repetido na mesma sequência, ou sequência completa com soma errada.
 */
export function findConflicts(puzzle: KakuroPuzzle, values: number[]) {
  const conflicts = new Set<number>();
  for (const run of puzzle.runs) {
    if (runStatus(run, values) !== "wrong") {
      continue;
    }
    run.cells.forEach((index) => {
      if (values[index]) {
        conflicts.add(index);
      }
    });
  }
  return conflicts;
}

/** O tabuleiro está resolvido quando toda sequência está completa, sem repetição e com a soma certa. */
export function isSolved(puzzle: KakuroPuzzle, values: number[]) {
  return puzzle.runs.every((run) => runStatus(run, values) === "correct");
}
