import { BOARD_SIZE, CELL_COUNT, isSunk, knowledgeOf, neighbours, shipCells } from "@/components/naval/game/engine";
import type { NavalDifficulty, NavalRules, Sea } from "@/components/naval/game/types";

/**
 * O que o computador pode saber do mar da pessoa: só o resultado dos próprios tiros e o tamanho
 * dos navios que faltam. As posições dos navios que ainda flutuam nunca chegam às estratégias.
 */
export type TargetView = {
  /**
   * "open": ainda não atirou; "water": água; "hit": acertou e o navio não afundou; "sunk": navio
   * afundado; "unsure": atirou, mas não sabe se acertou.
   */
  cells: Array<"open" | "water" | "hit" | "sunk" | "unsure">;
  /** Grupos de casas "unsure" e quantas delas são acertos. */
  doubts: Array<{ cells: number[]; hits: number }>;
  remaining: number[];
  allowTouching: boolean;
};

export function viewOf(sea: Sea, rules: Pick<NavalRules, "allowTouching" | "showHits">): TargetView {
  const sunkShips = sea.ships.filter((ship) => isSunk(ship, sea.shots));
  const sunkCells = new Set(sunkShips.flatMap(shipCells));
  const { marks, doubts } = knowledgeOf(sea, rules);
  return {
    cells: marks.map((mark, index) =>
      mark === "none" ? "open" : mark === "unsure" ? "unsure" : mark !== "hit" ? "water" : sunkCells.has(index) ? "sunk" : "hit",
    ),
    doubts,
    remaining: sea.ships.filter((ship) => !sunkShips.includes(ship)).map((ship) => ship.size),
    allowTouching: rules.allowTouching,
  };
}

type Random = () => number;

function pick<T>(options: T[], random: Random): T {
  return options[Math.floor(random() * options.length)];
}

function openCells(view: TargetView) {
  return view.cells.flatMap((cell, index) => (cell === "open" ? [index] : []));
}

/** Casas livres coladas (sem diagonal) a um acerto. Com dois acertos em linha, só as pontas da linha. */
function followUps(view: TargetView, useLines: boolean, target: "hit" | "unsure" = "hit"): number[] {
  const at = (row: number, col: number) =>
    row >= 0 && col >= 0 && row < BOARD_SIZE && col < BOARD_SIZE ? row * BOARD_SIZE + col : -1;
  const around: number[] = [];
  const lineEnds: number[] = [];

  view.cells.forEach((cell, index) => {
    if (cell !== target) return;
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
  if (near.length > 0) return pick(near, random);
  // Sem acerto confirmado, procura em volta dos tiros que podem ter acertado.
  const maybe = followUps(view, false, "unsure");
  return pick(maybe.length > 0 ? maybe : openCells(view), random);
}

/**
 * Difícil: conta de quantas maneiras os navios que faltam ainda cabem em cada casa e atira na mais
 * provável. Com um navio atingido, só contam as posições que passam por ele.
 */
function chooseHard(view: TargetView, random: Random): number {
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
        if (cells.some((cell) => (view.cells[cell] !== "open" && view.cells[cell] !== "hit") || impossible.has(cell))) continue;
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
    // Nenhuma posição livre passa pelos acertos (os outros tiros da rodada já cobrem tudo): volta a procurar.
    return hits.length > 0
      ? chooseHard({ ...view, cells: view.cells.map((cell) => (cell === "hit" ? "water" : cell)) }, random)
      : pick(openCells(view), random);
  }
  return pick(weights.flatMap((weight, index) => (weight === best ? [index] : [])), random);
}

const SAMPLE_STEPS = 24000;
const SAMPLE_WARMUP = 4000;

/**
 * Difícil com os acertos escondidos: sorteia milhares de frotas que combinam com tudo o que já se
 * sabe (inclusive "um destes três tiros acertou") e atira nas casas ocupadas com mais frequência.
 * Cada passo muda um navio de lugar; frotas que contrariam as contagens são aceitas cada vez menos.
 */
function chooseBySampling(view: TargetView, size: number, random: Random): number[] {
  const { remaining, doubts } = view;
  // Cada casa atingida vira uma contagem: a dos acertos certos (tem que ser 1) ou a da rodada.
  const groups = [
    ...doubts,
    ...view.cells.flatMap((cell, index) => (cell === "hit" ? [{ cells: [index], hits: 1 }] : [])),
  ];
  const groupOf = new Int16Array(CELL_COUNT).fill(-1);
  groups.forEach(({ cells }, group) => cells.forEach((cell) => (groupOf[cell] = group)));

  const options = remaining.map((length) => {
    const placements: number[][] = [];
    for (let index = 0; index < CELL_COUNT; index += 1) {
      const row = Math.floor(index / BOARD_SIZE);
      const col = index % BOARD_SIZE;
      for (const horizontal of [true, false]) {
        if ((horizontal ? col : row) + length > BOARD_SIZE) continue;
        const cells = shipCells({ row, col, size: length, horizontal });
        if (cells.every((cell) => view.cells[cell] !== "water" && view.cells[cell] !== "sunk")) placements.push(cells);
      }
    }
    return placements;
  });
  if (options.some((placements) => placements.length === 0)) {
    return [];
  }

  const around = Array.from({ length: CELL_COUNT }, (_, index) => (view.allowTouching ? [] : neighbours(index)));
  const occupied = new Int8Array(CELL_COUNT);
  const counts = new Int16Array(groups.length);
  const fleet = options.map((placements) => pick(placements, random));
  const put = (cells: number[], delta: number) => {
    for (const cell of cells) {
      occupied[cell] += delta;
      if (groupOf[cell] >= 0) counts[groupOf[cell]] += delta;
    }
  };
  fleet.forEach((cells) => put(cells, 1));

  /** Quanto o navio atrapalha os outros (que já estão no tabuleiro sem ele). */
  const clash = (cells: number[]) => {
    let total = 0;
    for (const cell of cells) {
      total += occupied[cell] * 2;
      for (const next of around[cell]) total += occupied[next];
    }
    return Math.min(total, 4);
  };
  const mismatch = () => groups.reduce((total, group, index) => total + Math.abs(group.hits - counts[index]), 0);

  const exact = new Float64Array(CELL_COUNT);
  const rough = new Float64Array(CELL_COUNT);
  let exactSamples = 0;
  for (let step = 0; step < SAMPLE_STEPS; step += 1) {
    const ship = Math.floor(random() * fleet.length);
    const current = fleet[ship];
    put(current, -1);
    const candidate = pick(options[ship], random);
    const currentClash = clash(current);
    const candidateClash = clash(candidate);
    put(current, 1);
    const before = mismatch() + currentClash;
    put(current, -1);
    put(candidate, 1);
    const after = mismatch() + candidateClash;
    if (after <= before || random() < Math.exp((before - after) * 1.6)) {
      fleet[ship] = candidate;
    } else {
      put(candidate, -1);
      put(current, 1);
    }
    if (step < SAMPLE_WARMUP) continue;
    const valid = mismatch() === 0 && fleet.every((cells) => {
      put(cells, -1);
      const ok = clash(cells) === 0;
      put(cells, 1);
      return ok;
    });
    if (valid) exactSamples += 1;
    const target = valid ? exact : rough;
    for (const cells of fleet) for (const cell of cells) target[cell] += 1;
  }

  const score = exactSamples >= 50 ? exact : rough;
  return openCells(view)
    .map((index) => ({ index, score: score[index] + random() * 0.5 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, size)
    .map(({ index }) => index);
}

/** Escolhe as casas da próxima rodada do computador, todas antes de saber o resultado de qualquer uma. */
export function chooseVolley(view: TargetView, difficulty: NavalDifficulty, size: number, random: Random = Math.random): number[] {
  if (difficulty === "hard" && view.doubts.length > 0) {
    const sampled = chooseBySampling(view, size, random);
    if (sampled.length === size) return sampled;
  }
  const choose = difficulty === "easy" ? chooseEasy : difficulty === "medium" ? chooseMedium : chooseHard;
  const cells = [...view.cells];
  const volley: number[] = [];
  while (volley.length < size) {
    const index = choose({ ...view, cells }, random);
    volley.push(index);
    // Os tiros seguintes contam esta casa como gasta e procuram cobrir outras possibilidades.
    cells[index] = "water";
  }
  return volley;
}
