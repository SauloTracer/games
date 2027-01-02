import { solve } from "@/components/bottles/game/solver";
import type { Bottle, BottlesDifficulty } from "@/components/bottles/game/types";

export const CAPACITY = 4;
export const EMPTY_BOTTLES = 2;
export const DIFFICULTIES: BottlesDifficulty[] = ["easy", "medium", "hard", "expert"];

const MAX_COLORS: Record<BottlesDifficulty, number> = { easy: 5, medium: 7, hard: 9, expert: 12 };
const SEED_BASE: Record<BottlesDifficulty, number> = { easy: 1, medium: 2, hard: 3, expert: 4 };

/** As primeiras fases de cada nível têm menos cores, para a dificuldade subir aos poucos. */
export function colorCount(difficulty: BottlesDifficulty, level: number) {
  const max = MAX_COLORS[difficulty];
  if (difficulty === "easy" && level === 1) return 3;
  return level <= 5 ? max - 1 : max;
}

export function maxColors(difficulty: BottlesDifficulty) {
  return MAX_COLORS[difficulty];
}

/** Quantas unidades da cor de cima estão juntas. */
export function topRun(bottle: Bottle) {
  let run = 0;
  while (run < bottle.length && bottle[bottle.length - 1 - run] === bottle[bottle.length - 1]) run += 1;
  return run;
}

export function isComplete(bottle: Bottle) {
  return bottle.length === CAPACITY && topRun(bottle) === CAPACITY;
}

export function isWon(bottles: Bottle[]) {
  return bottles.every((bottle) => bottle.length === 0 || isComplete(bottle));
}

/** Quanto líquido passa de uma garrafa para a outra (0 = jogada proibida). */
export function pourAmount(bottles: Bottle[], from: number, to: number) {
  const source = bottles[from];
  const target = bottles[to];
  if (from === to || !source?.length || !target || isComplete(source)) return 0;
  if (target.length && target[target.length - 1] !== source[source.length - 1]) return 0;
  return Math.min(topRun(source), CAPACITY - target.length);
}

export function pour(bottles: Bottle[], from: number, to: number): Bottle[] {
  const amount = pourAmount(bottles, from, to);
  if (!amount) return bottles;
  const moved = bottles[from].slice(-amount);
  return bottles.map((bottle, index) =>
    index === from ? bottle.slice(0, -amount) : index === to ? [...bottle, ...moved] : bottle,
  );
}

/** Há alguma jogada que muda a situação? Passar uma cor sozinha para outra garrafa vazia não conta. */
export function hasUsefulMove(bottles: Bottle[]) {
  return bottles.some((source, from) =>
    bottles.some((target, to) => {
      if (!pourAmount(bottles, from, to)) return false;
      return target.length > 0 || topRun(source) < source.length;
    }),
  );
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(colors: number, seed: number): Bottle[] {
  const random = mulberry32(seed);
  const units = Array.from({ length: colors * CAPACITY }, (_, index) => Math.floor(index / CAPACITY));
  for (let index = units.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [units[index], units[other]] = [units[other], units[index]];
  }
  const bottles = Array.from({ length: colors }, (_, index) => units.slice(index * CAPACITY, (index + 1) * CAPACITY));
  return [...bottles, ...Array.from({ length: EMPTY_BOTTLES }, () => [])];
}

/**
 * A mesma fase para todo mundo: o sorteio sai do número dela. Um sorteio só vale se o
 * resolvedor encontrar uma solução e se nenhuma garrafa já começar pronta.
 */
export function createLevel(difficulty: BottlesDifficulty, level: number): Bottle[] {
  const colors = colorCount(difficulty, level);
  for (let attempt = 0; ; attempt += 1) {
    const seed = Math.imul(SEED_BASE[difficulty] * 1_000_003 + level, 2654435761) + attempt * 7919;
    const bottles = shuffled(colors, seed);
    if (!bottles.some(isComplete) && solve(bottles)) return bottles;
  }
}
