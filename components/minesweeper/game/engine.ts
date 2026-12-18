import type { MinesweeperBoard, MinesweeperCell, MinesweeperDifficulty } from "@/components/minesweeper/game/types";

export const DIFFICULTIES: Record<MinesweeperDifficulty, { rows: number; cols: number; mines: number }> = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
};

export const DIFFICULTY_ORDER: MinesweeperDifficulty[] = ["easy", "medium", "hard"];

function emptyCell(): MinesweeperCell {
  return { mine: false, adjacent: 0, revealed: false, flagged: false, exploded: false };
}

/**
 * Tabuleiro vazio. Com `portrait`, tabuleiros mais largos que altos são girados (16x30 vira
 * 30x16) para caber na tela do celular; a quantidade de casas e de minas é a mesma.
 */
export function createBoard(difficulty: MinesweeperDifficulty, portrait = false): MinesweeperBoard {
  const config = DIFFICULTIES[difficulty];
  const swap = portrait && config.cols > config.rows;
  const rows = swap ? config.cols : config.rows;
  const cols = swap ? config.rows : config.cols;
  return {
    rows,
    cols,
    mines: config.mines,
    minesPlaced: false,
    cells: Array.from({ length: rows * cols }, emptyCell),
  };
}

export function neighbors(board: Pick<MinesweeperBoard, "rows" | "cols">, index: number) {
  const row = Math.floor(index / board.cols);
  const col = index % board.cols;
  const result: number[] = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < board.rows && c >= 0 && c < board.cols) {
        result.push(r * board.cols + c);
      }
    }
  }
  return result;
}

/**
 * Sorteia as minas evitando a casa do primeiro clique e as vizinhas dela, para a partida
 * sempre começar abrindo uma área (quando houver casas livres suficientes).
 */
export function placeMines(board: MinesweeperBoard, safeIndex: number, random: () => number = Math.random): MinesweeperBoard {
  const total = board.rows * board.cols;
  const safeZone = new Set([safeIndex, ...neighbors(board, safeIndex)]);
  let candidates = Array.from({ length: total }, (_, index) => index).filter((index) => !safeZone.has(index));
  if (candidates.length < board.mines) {
    candidates = Array.from({ length: total }, (_, index) => index).filter((index) => index !== safeIndex);
  }

  // Fisher-Yates parcial: só as primeiras `mines` posições interessam.
  for (let i = 0; i < board.mines; i += 1) {
    const j = i + Math.floor(random() * (candidates.length - i));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const mineSet = new Set(candidates.slice(0, board.mines));

  const cells = board.cells.map((cell, index) => ({ ...cell, mine: mineSet.has(index), adjacent: 0 }));
  cells.forEach((cell, index) => {
    if (!cell.mine) {
      cell.adjacent = neighbors(board, index).filter((n) => mineSet.has(n)).length;
    }
  });

  return { ...board, cells, minesPlaced: true };
}

export type RevealOutcome = "none" | "safe" | "exploded" | "won";

/** Abre a casa; se for zero, abre em cascata todas as vizinhas até chegar nos números. */
function floodReveal(board: MinesweeperBoard, cells: MinesweeperCell[], start: number) {
  const stack = [start];
  let opened = 0;
  while (stack.length) {
    const index = stack.pop() as number;
    const cell = cells[index];
    if (cell.revealed || cell.flagged) continue;
    cells[index] = { ...cell, revealed: true };
    opened += 1;
    if (!cell.mine && cell.adjacent === 0) {
      for (const n of neighbors(board, index)) {
        if (!cells[n].revealed && !cells[n].flagged) stack.push(n);
      }
    }
  }
  return opened;
}

export function isWon(board: MinesweeperBoard) {
  return board.minesPlaced && board.cells.every((cell) => cell.mine || cell.revealed);
}

/** Fim de jogo: mostra todas as minas e marca a que explodiu. */
function revealAllMines(cells: MinesweeperCell[], explodedIndex: number) {
  return cells.map((cell, index) =>
    cell.mine ? { ...cell, revealed: !cell.flagged || index === explodedIndex, exploded: index === explodedIndex } : cell,
  );
}

/** Vitória: as minas que faltavam ganham bandeira automaticamente. */
function flagAllMines(cells: MinesweeperCell[]) {
  return cells.map((cell) => (cell.mine ? { ...cell, flagged: true } : cell));
}

function finish(board: MinesweeperBoard, cells: MinesweeperCell[], hitMine: number | null) {
  if (hitMine !== null) {
    return { board: { ...board, cells: revealAllMines(cells, hitMine) }, outcome: "exploded" as RevealOutcome };
  }
  const next = { ...board, cells };
  if (isWon(next)) {
    return { board: { ...next, cells: flagAllMines(cells) }, outcome: "won" as RevealOutcome };
  }
  return { board: next, outcome: "safe" as RevealOutcome };
}

/**
 * Revela uma casa. Numa casa já aberta, faz o "acorde": se as bandeiras em volta batem com o
 * número, abre todas as vizinhas sem bandeira de uma vez.
 */
export function reveal(board: MinesweeperBoard, index: number, random?: () => number): { board: MinesweeperBoard; outcome: RevealOutcome } {
  let current = board;
  if (!current.minesPlaced) {
    current = placeMines(current, index, random);
  }

  const target = current.cells[index];
  if (!target || target.flagged) {
    return { board, outcome: "none" };
  }

  const cells = current.cells.slice();

  if (target.revealed) {
    if (target.adjacent === 0) {
      return { board, outcome: "none" };
    }
    const around = neighbors(current, index);
    const flags = around.filter((n) => cells[n].flagged).length;
    const closed = around.filter((n) => !cells[n].revealed && !cells[n].flagged);
    if (flags !== target.adjacent || closed.length === 0) {
      return { board, outcome: "none" };
    }
    let hitMine: number | null = null;
    for (const n of closed) {
      if (cells[n].mine) {
        hitMine = hitMine ?? n;
      } else {
        floodReveal(current, cells, n);
      }
    }
    return finish(current, cells, hitMine);
  }

  if (target.mine) {
    return finish(current, cells, index);
  }

  floodReveal(current, cells, index);
  return finish(current, cells, null);
}

/** Coloca ou tira a bandeira de uma casa fechada. */
export function toggleFlag(board: MinesweeperBoard, index: number): MinesweeperBoard | null {
  const cell = board.cells[index];
  if (!cell || cell.revealed) {
    return null;
  }
  const cells = board.cells.slice();
  cells[index] = { ...cell, flagged: !cell.flagged };
  return { ...board, cells };
}

export function countFlags(board: MinesweeperBoard) {
  return board.cells.reduce((total, cell) => total + (cell.flagged ? 1 : 0), 0);
}
