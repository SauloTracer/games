import { BOXES_LEVELS, type BoxesLevelData } from "@/components/boxes/game/levels";
import type { BoxKind, BoxesLevel, BoxesState, ButtonColor, Direction, Tile } from "@/components/boxes/game/types";

export const DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

const MAGNET_CHARS: Record<string, { facing: Direction; pull: boolean }> = {
  ">": { facing: "right", pull: true },
  "^": { facing: "up", pull: true },
  "<": { facing: "left", pull: true },
  v: { facing: "down", pull: true },
  "6": { facing: "right", pull: false },
  "8": { facing: "up", pull: false },
  "4": { facing: "left", pull: false },
  "2": { facing: "down", pull: false },
};

/** Limite de rodadas dos ímãs por jogada (evita laço se dois ímãs disputarem uma caixa). */
const MAX_MAGNET_ROUNDS = 64;

export function parseLevel(data: BoxesLevelData, index: number, number: number): BoxesLevel {
  const height = data.rows.length;
  const width = Math.max(...data.rows.map((row) => row.length));
  const tiles: Tile[] = [];
  const boxes: number[] = [];
  const boxKinds: BoxKind[] = [];
  const magnets: BoxesLevel["magnets"] = [];
  let player = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const char = data.rows[y][x] ?? "-";
      const position = y * width + x;
      const magnet = MAGNET_CHARS[char];

      if (magnet) {
        tiles.push({ kind: "magnet", ...magnet });
        magnets.push({ position, ...magnet });
        continue;
      }

      switch (char) {
        case "#":
          tiles.push({ kind: "wall" });
          break;
        case "-":
          tiles.push({ kind: "outside" });
          break;
        case ".":
        case "*":
        case "+":
        case "O":
          tiles.push({ kind: "goal" });
          break;
        case "r":
          tiles.push({ kind: "button", color: "red" });
          break;
        case "b":
          tiles.push({ kind: "button", color: "blue" });
          break;
        case "R":
          tiles.push({ kind: "door", color: "red" });
          break;
        case "B":
          tiles.push({ kind: "door", color: "blue" });
          break;
        default:
          tiles.push({ kind: "floor" });
      }

      if (char === "$" || char === "*") {
        boxes.push(position);
        boxKinds.push("box");
      } else if (char === "~") {
        boxes.push(position);
        boxKinds.push("ice");
      } else if (char === "o" || char === "O") {
        boxes.push(position);
        boxKinds.push("stone");
      } else if (char === "@" || char === "+") {
        player = position;
      }
    }
  }

  return { id: data.id, world: data.world, index, number, width, height, tiles, boxKinds, boxes, player, magnets };
}

export const LEVELS: BoxesLevel[] = (() => {
  const perWorld = new Map<string, number>();
  return BOXES_LEVELS.map((data, index) => {
    const number = (perWorld.get(data.world) ?? 0) + 1;
    perWorld.set(data.world, number);
    return parseLevel(data, index, number);
  });
})();

export function createInitialState(level: BoxesLevel): BoxesState {
  const state: BoxesState = { player: level.player, boxes: [...level.boxes], moves: 0, pushes: 0, facing: "down" };
  // Os ímãs já agem antes do primeiro passo, como no jogo original.
  return { ...state, boxes: settleMagnets(level, state.boxes, state.player).boxes };
}

function offset(level: BoxesLevel, direction: Direction) {
  switch (direction) {
    case "up":
      return -level.width;
    case "down":
      return level.width;
    case "left":
      return -1;
    case "right":
      return 1;
  }
}

export function step(level: BoxesLevel, position: number, direction: Direction) {
  const x = position % level.width;
  if ((direction === "left" && x === 0) || (direction === "right" && x === level.width - 1)) {
    return -1;
  }
  const next = position + offset(level, direction);
  return next >= 0 && next < level.tiles.length ? next : -1;
}

/** Cores de botão apertadas (por qualquer caixa ou pedra em cima). */
export function pressedButtons(level: BoxesLevel, boxes: number[]): Set<ButtonColor> {
  const pressed = new Set<ButtonColor>();
  for (const box of boxes) {
    const tile = level.tiles[box];
    if (tile.kind === "button") {
      pressed.add(tile.color);
    }
  }
  return pressed;
}

/** Dá para entrar nesta casa? (sem contar caixas) */
function isOpen(level: BoxesLevel, position: number, pressed: Set<ButtonColor>) {
  if (position < 0) {
    return false;
  }
  const tile = level.tiles[position];
  switch (tile.kind) {
    case "floor":
    case "goal":
    case "button":
      return true;
    case "door":
      return pressed.has(tile.color);
    default:
      return false;
  }
}

export function isDoorOpen(level: BoxesLevel, position: number, boxes: number[]) {
  const tile = level.tiles[position];
  return tile.kind === "door" && pressedButtons(level, boxes).has(tile.color);
}

function opposite(direction: Direction): Direction {
  return direction === "up" ? "down" : direction === "down" ? "up" : direction === "left" ? "right" : "left";
}

/**
 * Ímãs que agem na caixa nesta posição, com a direção em que cada um a move. Cada ímã age em
 * todas as caixas comuns da linha ou coluna para onde olha, mesmo atrás de paredes.
 */
function magnetForces(level: BoxesLevel, position: number): { magnet: number; direction: Direction }[] {
  const x = position % level.width;
  const y = Math.floor(position / level.width);
  const forces: { magnet: number; direction: Direction }[] = [];
  for (const magnet of level.magnets) {
    const mx = magnet.position % level.width;
    const my = Math.floor(magnet.position / level.width);
    const inRange =
      (magnet.facing === "right" && y === my && x > mx) ||
      (magnet.facing === "left" && y === my && x < mx) ||
      (magnet.facing === "down" && x === mx && y > my) ||
      (magnet.facing === "up" && x === mx && y < my);
    if (inRange) {
      forces.push({ magnet: magnet.position, direction: magnet.pull ? opposite(magnet.facing) : magnet.facing });
    }
  }
  return forces;
}

/** Um quadro da animação dos ímãs: onde as caixas ficaram e quais ímãs as moveram. */
export type MagnetFrame = { boxes: number[]; magnets: number[] };

/**
 * Move as caixas comuns pelos ímãs, uma casa por rodada, até tudo parar. Devolve também
 * cada rodada, para a tela mostrar as caixas andando devagar.
 */
function settleMagnets(level: BoxesLevel, start: number[], player: number): { boxes: number[]; frames: MagnetFrame[] } {
  if (!level.magnets.length) {
    return { boxes: start, frames: [] };
  }
  const boxes = [...start];
  const frames: MagnetFrame[] = [];
  for (let round = 0; round < MAX_MAGNET_ROUNDS; round += 1) {
    const acting = new Set<number>();
    for (let index = 0; index < boxes.length; index += 1) {
      if (level.boxKinds[index] !== "box") {
        continue;
      }
      const pressed = pressedButtons(level, boxes);
      const canGo = (direction: Direction) => {
        const next = step(level, boxes[index], direction);
        return isOpen(level, next, pressed) && next !== player && !boxes.includes(next);
      };
      // Forças opostas se anulam, como no original (cada ímã move a caixa se houver espaço).
      let dx = 0;
      let dy = 0;
      const pulling: number[] = [];
      for (const { magnet, direction } of magnetForces(level, boxes[index])) {
        if (!canGo(direction)) continue;
        pulling.push(magnet);
        if (direction === "left") dx -= 1;
        if (direction === "right") dx += 1;
        if (direction === "up") dy -= 1;
        if (direction === "down") dy += 1;
      }
      const horizontal: Direction | null = dx < 0 ? "left" : dx > 0 ? "right" : null;
      const vertical: Direction | null = dy < 0 ? "up" : dy > 0 ? "down" : null;
      let moved = false;
      for (const direction of [horizontal, vertical]) {
        if (direction && canGo(direction)) {
          boxes[index] = step(level, boxes[index], direction);
          moved = true;
        }
      }
      if (moved) {
        pulling.forEach((magnet) => acting.add(magnet));
      }
    }
    if (!acting.size) {
      break;
    }
    frames.push({ boxes: [...boxes], magnets: [...acting] });
  }
  return { boxes, frames };
}

/** Um passo do jogador. Devolve null se não der para andar (parede, porta fechada ou caixa travada). */
export function moveState(
  level: BoxesLevel,
  state: BoxesState,
  direction: Direction,
): { state: BoxesState; pushed: boolean; frames: MagnetFrame[] } | null {
  const target = step(level, state.player, direction);
  if (target < 0) {
    return null;
  }
  const pressed = pressedButtons(level, state.boxes);
  const boxIndex = state.boxes.indexOf(target);

  if (boxIndex === -1) {
    if (!isOpen(level, target, pressed)) {
      return null;
    }
    const settled = settleMagnets(level, state.boxes, target);
    return {
      state: { ...state, player: target, boxes: settled.boxes, moves: state.moves + 1, facing: direction },
      pushed: false,
      frames: settled.frames,
    };
  }

  const free = (position: number, boxes: number[]) =>
    isOpen(level, position, pressedButtons(level, boxes)) && !boxes.includes(position);

  const boxes = [...state.boxes];
  let destination = step(level, target, direction);
  if (!free(destination, boxes)) {
    return null;
  }
  boxes[boxIndex] = destination;

  // Caixa de gelo continua deslizando até encontrar parede, porta fechada ou outra caixa.
  if (level.boxKinds[boxIndex] === "ice") {
    for (;;) {
      const next = step(level, destination, direction);
      if (!free(next, boxes)) {
        break;
      }
      destination = next;
      boxes[boxIndex] = destination;
    }
  }

  const pushedBoxes = [...boxes];
  const settled = settleMagnets(level, boxes, target);
  return {
    state: { player: target, boxes: settled.boxes, moves: state.moves + 1, pushes: state.pushes + 1, facing: direction },
    pushed: true,
    // Primeiro quadro: a caixa empurrada antes de os ímãs agirem.
    frames: settled.frames.length ? [{ boxes: pushedBoxes, magnets: [] }, ...settled.frames] : [],
  };
}

/** Caminho mais curto até `target` sem empurrar nada (para andar com um toque). */
export function findWalkPath(level: BoxesLevel, state: BoxesState, target: number): Direction[] | null {
  if (target === state.player) {
    return [];
  }
  const pressed = pressedButtons(level, state.boxes);
  const walkable = (position: number) => isOpen(level, position, pressed) && !state.boxes.includes(position);
  if (!walkable(target)) {
    return null;
  }

  const previous = new Map<number, { from: number; direction: Direction }>();
  const queue = [state.player];
  const visited = new Set([state.player]);

  while (queue.length) {
    const current = queue.shift() as number;
    for (const direction of DIRECTIONS) {
      const next = step(level, current, direction);
      if (next < 0 || visited.has(next) || !walkable(next)) {
        continue;
      }
      visited.add(next);
      previous.set(next, { from: current, direction });
      if (next === target) {
        const path: Direction[] = [];
        let cursor = target;
        while (cursor !== state.player) {
          const entry = previous.get(cursor) as { from: number; direction: Direction };
          path.push(entry.direction);
          cursor = entry.from;
        }
        return path.reverse();
      }
      queue.push(next);
    }
  }

  return null;
}

/** Direção de `from` até uma casa vizinha `to`, ou null se não forem vizinhas. */
export function directionBetween(level: BoxesLevel, from: number, to: number): Direction | null {
  return DIRECTIONS.find((direction) => step(level, from, direction) === to) ?? null;
}

/** Vence quando todas as caixas (comuns e de gelo) estão em alvos; pedras não contam. */
export function isSolved(level: BoxesLevel, state: BoxesState) {
  return state.boxes.every((box, index) => level.boxKinds[index] === "stone" || level.tiles[box].kind === "goal");
}

export function countBoxesOnGoal(level: BoxesLevel, state: BoxesState) {
  return state.boxes.filter((box, index) => level.boxKinds[index] !== "stone" && level.tiles[box].kind === "goal")
    .length;
}

export function countGoalBoxes(level: BoxesLevel) {
  return level.boxKinds.filter((kind) => kind !== "stone").length;
}
