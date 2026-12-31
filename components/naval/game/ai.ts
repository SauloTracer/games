import { BOARD_SIZE, CELL_COUNT, isSunk, neighbours, shipCells } from "@/components/naval/game/engine";
import type { NavalDifficulty, Sea } from "@/components/naval/game/types";

/**
 * O que o computador pode saber do mar da pessoa: só o resultado dos próprios tiros e o tamanho
 * dos navios que faltam. As posições dos navios que ainda flutuam nunca chegam às estratégias.
 */
export type TargetView = {
  /** "open": ainda não atirou; "water": água; "hit": acertou e o navio não afundou; "sunk": navio afundado. */
  cells: Array<"open" | "water" | "hit" | "sunk">;
  remaining: number[];
  allowTouching: boolean;
};

export function viewOf(sea: Sea, allowTouching: boolean): TargetView {
  const sunkShips = sea.ships.filter((ship) => isSunk(ship, sea.shots));
  const sunkCells = new Set(sunkShips.flatMap(shipCells));
  return {
    cells: sea.shots.map((mark, index) =>
      mark === "none" ? "open" : mark !== "hit" ? "water" : sunkCells.has(index) ? "sunk" : "hit",
    ),
    remaining: sea.ships.filter((ship) => !sunkShips.includes(ship)).map((ship) => ship.size),
    allowTouching,
  };
}

type Random = () => number;

function pick(options: number[], random: Random) {
  return options[Math.floor(random() * options.length)];
}

function openCells(view: TargetView) {
  return view.cells.flatMap((cell, index) => (cell === "open" ? [index] : []));
}

/** Casas livres coladas (sem diagonal) a um acerto. Com dois acertos em linha, só as pontas da linha. */
function followUps(view: TargetView, useLines: boolean): number[] {
  const at = (row: number, col: number) =>
    row >= 0 && col >= 0 && row < BOARD_SIZE && col < BOARD_SIZE ? row * BOARD_SIZE + col : -1;
  const around: number[] = [];
  const lineEnds: number[] = [];

  view.cells.forEach((cell, index) => {
    if (cell !== "hit") return;
    const row = Math.floor(index / BOARD_SIZE);
    const col = index % BOARD_SIZE;
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const next = at(row + dr, col + dc);
      if (next < 0 || view.cells[next] !== "open") continue;
      around.push(next);
      const behind = at(row - dr, col - dc);
      if (behind >= 0 && view.cells[behind] === "hit") lineEnds.push(next);
    }
  });
  return useLines && lineEnds.length > 0 ? lineEnds : around;
}

/** Fácil: atira ao acaso e só às vezes insiste perto de um acerto. */
function chooseEasy(view: TargetView, random: Random) {
  const near = followUps(view, false);
  return near.length > 0 && random() < 0.5 ? pick(near, random) : pick(openCells(view), random);
}

/** Médio: procura ao acaso, mas depois de acertar persegue o navio até afundar. */
function chooseMedium(view: TargetView, random: Random) {
  const near = followUps(view, true);
  return pick(near.length > 0 ? near : openCells(view), random);
}

/**
 * Difícil: conta de quantas maneiras os navios que faltam ainda cabem em cada casa e atira na mais
 * provável. Com um navio atingido, só contam as posições que passam por ele.
 */
function chooseHard(view: TargetView, random: Random) {
  const hits = view.cells.flatMap((cell, index) => (cell === "hit" ? [index] : []));
  const hitSet = new Set(hits);
  // Sem navios encostados, as diagonais de um acerto são água com certeza.
  const impossible = new Set<number>();
  if (!view.allowTouching) {
    for (const hit of hits) {
      for (const index of neighbours(hit)) {
        const diagonal = index % BOARD_SIZE !== hit % BOARD_SIZE && Math.floor(index / BOARD_SIZE) !== Math.floor(hit / BOARD_SIZE);
        if (diagonal) impossible.add(index);
      }
    }
  }

  const weights = new Array<number>(CELL_COUNT).fill(0);
  for (const size of view.remaining) {
    for (let index = 0; index < CELL_COUNT; index += 1) {
      const row = Math.floor(index / BOARD_SIZE);
      const col = index % BOARD_SIZE;
      for (const horizontal of [true, false]) {
        if ((horizontal ? col : row) + size > BOARD_SIZE) continue;
        const cells = shipCells({ row, col, size, horizontal });
        if (cells.some((cell) => view.cells[cell] === "water" || view.cells[cell] === "sunk" || impossible.has(cell))) continue;
        const covered = cells.filter((cell) => hitSet.has(cell)).length;
        if (hits.length > 0 && covered === 0) continue;
        // Um navio que explica vários acertos de uma vez é muito mais provável do que vários navios.
        const weight = covered > 1 ? 50 ** (covered - 1) : 1;
        for (const cell of cells) {
          if (view.cells[cell] === "open") weights[cell] += weight;
        }
      }
    }
  }

  const best = Math.max(...weights);
  if (best <= 0) {
    return chooseMedium(view, random);
  }
  return pick(weights.flatMap((weight, index) => (weight === best ? [index] : [])), random);
}

/** Escolhe a casa do próximo tiro do computador. */
export function chooseShot(view: TargetView, difficulty: NavalDifficulty, random: Random = Math.random): number {
  if (difficulty === "easy") return chooseEasy(view, random);
  if (difficulty === "medium") return chooseMedium(view, random);
  return chooseHard(view, random);
}
