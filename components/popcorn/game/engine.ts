import type {
  Direction,
  ItemKind,
  Mover,
  Pest,
  PestKind,
  PlantedCob,
  PopcornDifficulty,
  PopcornEvents,
  PopcornInput,
  PopcornStage,
  PopcornWorld,
  Tile,
} from "@/components/popcorn/game/types";

export const SIZE = 11;
export const STEP_SECONDS = 1 / 60;
export const POP_SECONDS = 2.2;
export const HEAT_SECONDS = 0.45;
export const NAP_SECONDS = 1.6;
export const ROLL_COOLDOWN = 4;
export const PEST_POINTS: Record<PestKind, number> = { ant: 100, crow: 150, snail: 200 };
export const GOLD_POINTS = 250;
export const POPCORN_POINTS = 10;
const ITEM_POINTS = 50;
const POPCORN_SECONDS = 8;
const POPCORN_LIMIT = 60;
const SAFE_SECONDS = 2.5;
const ROLL_SPEED = 13;
const PLAYER_SPEED = 4.4;
const MAX_LIVES = 5;
const MAX_REACH = 5;
const MAX_COBS = 5;
const MAX_SPEED = 6.4;
const PEST_SPEED: Record<PestKind, number> = { ant: 2.3, crow: 1.9, snail: 1.2 };
const PAR_SECONDS = 150;

export const START_LIVES: Record<PopcornDifficulty, number> = { easy: 5, normal: 3, hard: 2 };
const PACE: Record<PopcornDifficulty, number> = { easy: 0.75, normal: 1, hard: 1.25 };

export const DELTA: Record<Direction, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRECTIONS = Object.keys(DELTA) as Direction[];

const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
const at = (x: number, y: number) => y * SIZE + x;
const standing = (x: number, y: number, facing: Direction): Mover => ({ x, y, toX: x, toY: y, progress: 0, facing });

/** Posição contínua, em casas. */
export const position = (mover: Mover): [number, number] => [
  mover.x + (mover.toX - mover.x) * mover.progress,
  mover.y + (mover.toY - mover.y) * mover.progress,
];

/** Casa em que o corpo está na maior parte. */
const bodyCell = (mover: Mover) => (mover.progress >= 0.5 ? at(mover.toX, mover.toY) : at(mover.x, mover.y));

type Carry = { score: number; lives: number; reach: number; maxCobs: number; speed: number };

export function createWorld(
  stage: PopcornStage,
  stageIndex: number,
  difficulty: PopcornDifficulty,
  carry?: Carry,
  random: () => number = Math.random,
): PopcornWorld {
  const tiles: Tile[] = [];
  const pests: Pest[] = [];
  const hay: number[] = [];
  let player = standing(0, 0, "down");
  let burrow = 0;
  const legend: Record<string, Tile> = { T: "tree", "~": "pond", h: "hay" };
  const pestLegend: Record<string, PestKind> = { a: "ant", s: "snail", c: "crow" };

  stage.map.forEach((row, y) =>
    [...row].forEach((char, x) => {
      const tile = legend[char] ?? "ground";
      tiles.push(tile);
      if (tile === "hay") hay.push(at(x, y));
      if (char === "P") player = standing(x, y, "down");
      if (char === "O") burrow = at(x, y);
      const kind = pestLegend[char];
      if (kind) {
        pests.push({ ...standing(x, y, "down"), id: pests.length, kind, hunger: kind === "snail" ? 2 : 1, pause: 1, nap: null });
      }
    }),
  );

  // Sorteia o que cada fardo esconde.
  for (let index = hay.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [hay[index], hay[other]] = [hay[other], hay[index]];
  }
  const boosts: ItemKind[] = ["butter", "cob", "pepper"];
  const extras: ItemKind[] = [boosts[stageIndex % 3], boosts[(stageIndex + 1) % 3], stageIndex % 2 ? "heart" : boosts[Math.floor(random() * 3)]];
  const contents: ItemKind[] = [...Array.from({ length: stage.gold }, () => "gold" as const), ...extras];
  const hidden = new Map<number, ItemKind>(contents.map((item, index) => [hay[index], item]));

  return {
    tiles,
    hidden,
    items: new Map(),
    heat: tiles.map(() => 0),
    popcorn: tiles.map(() => 0),
    player: {
      ...player,
      rolling: false,
      rollCooldown: 0,
      safe: SAFE_SECONDS,
      reach: carry?.reach ?? 2,
      maxCobs: carry?.maxCobs ?? 1,
      speed: carry?.speed ?? PLAYER_SPEED,
    },
    pests,
    cobs: [],
    burrow,
    gold: 0,
    goldTotal: stage.gold,
    score: carry?.score ?? 0,
    lives: carry?.lives ?? START_LIVES[difficulty],
    stage: stageIndex,
    elapsed: 0,
    timeBonus: 0,
    popcornLeft: POPCORN_LIMIT,
    pestSpeed: PACE[difficulty] * (1 + stageIndex * 0.03),
    difficulty,
    status: "playing",
  };
}

/** O que passa de uma fase para a outra. */
export const carryOver = (world: PopcornWorld): Carry => ({
  score: world.score,
  lives: world.lives,
  reach: world.player.reach,
  maxCobs: world.player.maxCobs,
  speed: world.player.speed,
});

/** Casas alcançadas por um estouro: o feno segura a pipoca, a árvore bloqueia e a lagoa deixa passar. */
export function burstCells(world: PopcornWorld, x: number, y: number, reach: number) {
  const cells = [at(x, y)];
  for (const direction of DIRECTIONS) {
    const [dx, dy] = DELTA[direction];
    for (let distance = 1; distance <= reach; distance += 1) {
      const nx = x + dx * distance;
      const ny = y + dy * distance;
      if (!inside(nx, ny) || world.tiles[at(nx, ny)] === "tree") break;
      cells.push(at(nx, ny));
      if (world.tiles[at(nx, ny)] === "hay") break;
    }
  }
  return cells;
}

export function canWalk(world: PopcornWorld, x: number, y: number) {
  return inside(x, y) && world.tiles[at(x, y)] === "ground" && !world.cobs.some((cob) => cob.x === x && cob.y === y);
}

const pestCanEnter = (world: PopcornWorld, pest: Pest, x: number, y: number) =>
  pest.kind === "crow" ? inside(x, y) : canWalk(world, x, y);

/** Primeiro passo do caminho mais curto até a pipoca mais próxima (até 6 casas). */
function stepToPopcorn(world: PopcornWorld, pest: Pest): Direction | null {
  const seen = new Set([at(pest.x, pest.y)]);
  let frontier: { x: number; y: number; first: Direction | null }[] = [{ x: pest.x, y: pest.y, first: null }];
  for (let depth = 0; depth < 6; depth += 1) {
    const next: typeof frontier = [];
    for (const node of frontier) {
      for (const direction of DIRECTIONS) {
        const x = node.x + DELTA[direction][0];
        const y = node.y + DELTA[direction][1];
        if (!pestCanEnter(world, pest, x, y) || seen.has(at(x, y))) continue;
        seen.add(at(x, y));
        const first = node.first ?? direction;
        if (world.popcorn[at(x, y)] > 0) return first;
        next.push({ x, y, first });
      }
    }
    frontier = next;
  }
  return null;
}

const OPPOSITE: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };
const CHASE: Record<PopcornDifficulty, number> = { easy: 0.15, normal: 0.35, hard: 0.55 };

function choosePestStep(world: PopcornWorld, pest: Pest, random: () => number): Direction | null {
  const options = DIRECTIONS.filter((d) => pestCanEnter(world, pest, pest.x + DELTA[d][0], pest.y + DELTA[d][1]));
  if (!options.length) return null;

  if (pest.kind === "ant") {
    const toFood = stepToPopcorn(world, pest);
    if (toFood) return toFood;
  }
  if (pest.kind === "crow" && random() < CHASE[world.difficulty]) {
    const dx = world.player.x - pest.x;
    const dy = world.player.y - pest.y;
    const wanted: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
    if (options.includes(wanted)) return wanted;
  }
  // Passeio: costuma seguir em frente e só dá meia-volta quando não há saída.
  if (options.includes(pest.facing) && random() < 0.6) return pest.facing;
  const turns = options.filter((d) => d !== OPPOSITE[pest.facing]);
  const pool = turns.length ? turns : options;
  return pool[Math.floor(random() * pool.length)];
}

/** Anda até completar o passo; devolve true quando chega à casa nova. */
function advance(mover: Mover, distance: number) {
  if (mover.toX === mover.x && mover.toY === mover.y) return false;
  mover.progress += distance;
  if (mover.progress < 1) return false;
  mover.x = mover.toX;
  mover.y = mover.toY;
  mover.progress = 0;
  return true;
}

function setStep(mover: Mover, direction: Direction) {
  mover.facing = direction;
  mover.toX = mover.x + DELTA[direction][0];
  mover.toY = mover.y + DELTA[direction][1];
}

const isMoving = (mover: Mover) => mover.toX !== mover.x || mover.toY !== mover.y;

function pop(world: PopcornWorld, first: PlantedCob[], events: PopcornEvents) {
  const queue = [...first];
  const hay = new Set<number>();
  world.cobs = world.cobs.filter((cob) => !first.includes(cob));
  while (queue.length) {
    const cob = queue.shift()!;
    events.popped = true;
    for (const cell of burstCells(world, cob.x, cob.y, cob.reach)) {
      world.heat[cell] = HEAT_SECONDS;
      if (world.tiles[cell] === "hay") hay.add(cell);
      if (world.tiles[cell] === "ground") world.popcorn[cell] = POPCORN_SECONDS;
      // Uma espiga alcançada estoura junto.
      const chained = world.cobs.filter((other) => at(other.x, other.y) === cell);
      if (chained.length) {
        world.cobs = world.cobs.filter((other) => !chained.includes(other));
        queue.push(...chained);
      }
    }
  }
  // O feno só some no fim, para segurar também os estouros em cadeia.
  for (const cell of hay) {
    world.tiles[cell] = "ground";
    const item = world.hidden.get(cell);
    if (item) {
      world.hidden.delete(cell);
      world.items.set(cell, item);
    } else {
      world.popcorn[cell] = POPCORN_SECONDS;
    }
  }
}

function collect(world: PopcornWorld, cell: number, events: PopcornEvents) {
  const { player } = world;
  if (world.popcorn[cell] > 0 && world.heat[cell] <= 0) {
    world.popcorn[cell] = 0;
    events.ate = true;
    if (world.popcornLeft > 0) {
      world.popcornLeft -= 1;
      world.score += POPCORN_POINTS;
    }
  }
  const item = world.items.get(cell);
  if (!item) return;
  world.items.delete(cell);
  events.item = item;
  world.score += item === "gold" ? GOLD_POINTS : ITEM_POINTS;
  if (item === "gold") {
    world.gold += 1;
    if (world.gold === world.goldTotal) events.opened = true;
  } else if (item === "butter") player.reach = Math.min(MAX_REACH, player.reach + 1);
  else if (item === "cob") player.maxCobs = Math.min(MAX_COBS, player.maxCobs + 1);
  else if (item === "pepper") player.speed = Math.min(MAX_SPEED, player.speed + 0.5);
  else if (world.lives < MAX_LIVES) world.lives += 1;
}

export function stepWorld(world: PopcornWorld, input: PopcornInput, dt: number, random: () => number = Math.random): PopcornEvents {
  const events: PopcornEvents = {
    planted: false, popped: false, rolled: false, hurt: false, ate: false, item: null, napped: false, opened: false,
  };
  if (world.status !== "playing") return events;
  const { player } = world;

  world.elapsed += dt;
  player.safe = Math.max(0, player.safe - dt);
  player.rollCooldown = Math.max(0, player.rollCooldown - dt);
  for (let cell = 0; cell < world.tiles.length; cell += 1) {
    world.heat[cell] = Math.max(0, world.heat[cell] - dt);
    world.popcorn[cell] = Math.max(0, world.popcorn[cell] - dt);
  }

  // Plantar, na casa em que o tatu está.
  if (input.plant && !player.rolling && world.cobs.length < player.maxCobs) {
    const cell = bodyCell(player);
    const x = cell % SIZE;
    const y = Math.floor(cell / SIZE);
    if (cell !== world.burrow && canWalk(world, x, y)) {
      world.cobs.push({ x, y, time: POP_SECONDS, reach: player.reach });
      events.planted = true;
    }
  }

  // Rolar: segue reto, protegido pela carapaça, até bater em alguma coisa.
  if (input.roll && !player.rolling && player.rollCooldown <= 0) {
    if (!isMoving(player)) {
      const direction = input.direction ?? player.facing;
      if (canWalk(world, player.x + DELTA[direction][0], player.y + DELTA[direction][1])) setStep(player, direction);
    }
    if (isMoving(player)) {
      player.rolling = true;
      player.rollCooldown = ROLL_COOLDOWN;
      events.rolled = true;
    }
  }

  // No meio de um passo dá para voltar atrás na hora.
  if (isMoving(player) && !player.rolling && input.direction === OPPOSITE[player.facing]) {
    const { x, y } = player;
    if (canWalk(world, x, y)) {
      player.x = player.toX;
      player.y = player.toY;
      player.toX = x;
      player.toY = y;
      player.progress = 1 - player.progress;
      player.facing = input.direction;
    }
  }
  const arrived = advance(player, (player.rolling ? ROLL_SPEED : player.speed) * dt);
  if (!isMoving(player)) {
    const direction = player.rolling ? player.facing : input.direction;
    if (direction) {
      player.facing = direction;
      if (canWalk(world, player.x + DELTA[direction][0], player.y + DELTA[direction][1])) setStep(player, direction);
      else if (player.rolling) {
        player.rolling = false;
        player.safe = Math.max(player.safe, 0.25);
      }
    }
  }
  if (arrived || !isMoving(player)) collect(world, at(player.x, player.y), events);

  for (const cob of world.cobs) cob.time -= dt;
  const ready = world.cobs.filter((cob) => cob.time <= 0);
  if (ready.length) pop(world, ready, events);

  for (const pest of world.pests) {
    if (pest.nap !== null) {
      pest.nap -= dt;
      continue;
    }
    if (pest.pause > 0) {
      pest.pause -= dt;
    } else {
      if (advance(pest, PEST_SPEED[pest.kind] * world.pestSpeed * dt) && pest.kind !== "crow" && world.popcorn[at(pest.x, pest.y)] > 0) {
        world.popcorn[at(pest.x, pest.y)] = 0;
        pest.pause = 0.7;
      }
      if (!isMoving(pest) && pest.pause <= 0) {
        const direction = choosePestStep(world, pest, random);
        if (direction) setStep(pest, direction);
      }
    }
    // Chuva de pipoca: come até se fartar. O caracol precisa de duas porções (uma por estouro).
    if (world.heat[bodyCell(pest)] > HEAT_SECONDS - dt * 2) {
      pest.hunger -= 1;
      pest.pause = 1.2;
      if (pest.hunger <= 0) {
        pest.nap = NAP_SECONDS;
        world.score += PEST_POINTS[pest.kind];
        events.napped = true;
      }
    }
  }
  world.pests = world.pests.filter((pest) => pest.nap === null || pest.nap > 0);

  // O que machuca: pipoca quente e pragas acordadas.
  if (!player.rolling && player.safe <= 0) {
    const [px, py] = position(player);
    const touched = world.pests.some((pest) => {
      if (pest.nap !== null) return false;
      const [x, y] = position(pest);
      return Math.hypot(x - px, y - py) < 0.6;
    });
    if (touched || world.heat[bodyCell(player)] > 0) {
      world.lives -= 1;
      player.safe = SAFE_SECONDS;
      events.hurt = true;
      if (world.lives <= 0) {
        world.status = "over";
        return events;
      }
    }
  }

  if (world.gold === world.goldTotal && at(player.x, player.y) === world.burrow && player.progress < 0.3) {
    world.timeBonus = Math.max(0, Math.ceil(PAR_SECONDS - world.elapsed)) * 5;
    world.score += world.timeBonus;
    world.status = "clear";
  }
  return events;
}
