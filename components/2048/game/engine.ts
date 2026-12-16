import type { BoardState, Direction, Tile } from "@/components/2048/game/types";

export const WIN_VALUE = 2048;

type Random = () => number;

function emptyCells(size: number, tiles: Tile[]) {
  const taken = new Set(tiles.map((tile) => tile.row * size + tile.col));
  const cells: Array<{ row: number; col: number }> = [];
  for (let index = 0; index < size * size; index += 1) {
    if (!taken.has(index)) {
      cells.push({ row: Math.floor(index / size), col: index % size });
    }
  }
  return cells;
}

/** Coloca um 2 (90%) ou um 4 (10%) numa casa vazia aleatória. */
export function spawnTile(state: BoardState, random: Random = Math.random): BoardState {
  const cells = emptyCells(state.size, state.tiles);
  if (!cells.length) {
    return state;
  }
  const cell = cells[Math.floor(random() * cells.length)];
  const tile: Tile = { id: state.nextId, value: random() < 0.9 ? 2 : 4, row: cell.row, col: cell.col, isNew: true };
  return { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 };
}

export function createBoard(size: number, random: Random = Math.random): BoardState {
  const empty: BoardState = { size, tiles: [], ghosts: [], score: 0, moves: 0, nextId: 1, keepPlaying: false };
  return spawnTile(spawnTile(empty, random), random);
}

/**
 * Para cada direção, devolve as linhas na ordem em que as peças se empilham:
 * o primeiro item de cada linha é a casa encostada na parede para onde elas vão.
 */
function lines(size: number, direction: Direction) {
  const result: Array<Array<{ row: number; col: number }>> = [];
  for (let line = 0; line < size; line += 1) {
    const cells: Array<{ row: number; col: number }> = [];
    for (let step = 0; step < size; step += 1) {
      const far = size - 1 - step;
      if (direction === "left") cells.push({ row: line, col: step });
      if (direction === "right") cells.push({ row: line, col: far });
      if (direction === "up") cells.push({ row: step, col: line });
      if (direction === "down") cells.push({ row: far, col: line });
    }
    result.push(cells);
  }
  return result;
}

export type MoveResult = {
  state: BoardState;
  moved: boolean;
  gained: number;
  /** Maior valor criado por junção nesta jogada (0 se nenhuma). */
  mergedMax: number;
};

/** Desliza todas as peças numa direção, juntando pares iguais uma única vez por jogada. */
export function slide(state: BoardState, direction: Direction): MoveResult {
  const { size } = state;
  const byCell = new Map<number, Tile>();
  for (const tile of state.tiles) {
    byCell.set(tile.row * size + tile.col, tile);
  }

  let nextId = state.nextId;
  let gained = 0;
  let mergedMax = 0;
  let moved = false;
  const tiles: Tile[] = [];
  const ghosts: Tile[] = [];

  for (const cells of lines(size, direction)) {
    const line = cells
      .map((cell) => byCell.get(cell.row * size + cell.col))
      .filter((tile): tile is Tile => Boolean(tile));

    let target = 0;
    for (let index = 0; index < line.length; index += 1) {
      const current = line[index];
      const next = line[index + 1];
      const cell = cells[target];

      if (next && next.value === current.value) {
        const value = current.value * 2;
        // As duas peças deslizam até a casa e somem por baixo da nova.
        ghosts.push({ ...current, row: cell.row, col: cell.col, isNew: false, merged: false });
        ghosts.push({ ...next, row: cell.row, col: cell.col, isNew: false, merged: false });
        tiles.push({ id: nextId, value, row: cell.row, col: cell.col, merged: true });
        nextId += 1;
        gained += value;
        mergedMax = Math.max(mergedMax, value);
        moved = true;
        index += 1;
      } else {
        if (current.row !== cell.row || current.col !== cell.col) {
          moved = true;
        }
        tiles.push({ ...current, row: cell.row, col: cell.col, isNew: false, merged: false });
      }
      target += 1;
    }
  }

  if (!moved) {
    return { state, moved: false, gained: 0, mergedMax: 0 };
  }

  return {
    state: { ...state, tiles, ghosts, nextId, score: state.score + gained, moves: state.moves + 1 },
    moved: true,
    gained,
    mergedMax,
  };
}

export function canMove(state: BoardState) {
  const { size, tiles } = state;
  if (tiles.length < size * size) {
    return true;
  }
  const grid: number[] = new Array(size * size).fill(0);
  for (const tile of tiles) {
    grid[tile.row * size + tile.col] = tile.value;
  }
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const value = grid[row * size + col];
      if (col + 1 < size && grid[row * size + col + 1] === value) return true;
      if (row + 1 < size && grid[(row + 1) * size + col] === value) return true;
    }
  }
  return false;
}

export function maxTile(state: BoardState) {
  return state.tiles.reduce((best, tile) => Math.max(best, tile.value), 0);
}

export function hasWon(state: BoardState) {
  return maxTile(state) >= WIN_VALUE;
}

/** Valida um estado salvo antes de retomá-lo. */
export function isValidState(value: unknown): value is BoardState {
  if (!value || typeof value !== "object") return false;
  const state = value as BoardState;
  if (!Number.isInteger(state.size) || state.size < 3 || state.size > 8) return false;
  if (!Array.isArray(state.tiles) || !state.tiles.length) return false;
  const seen = new Set<number>();
  for (const tile of state.tiles) {
    if (!tile || !Number.isInteger(tile.value) || tile.value < 2) return false;
    if (!Number.isInteger(tile.row) || !Number.isInteger(tile.col)) return false;
    if (tile.row < 0 || tile.col < 0 || tile.row >= state.size || tile.col >= state.size) return false;
    const key = tile.row * state.size + tile.col;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return Number.isFinite(state.score) && Number.isFinite(state.moves) && Number.isFinite(state.nextId);
}
