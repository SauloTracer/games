import { pour, pourAmount, topRun } from "@/components/bottles/game/engine";
import type { Bottle, Pour } from "@/components/bottles/game/types";

const NODE_LIMIT = 40_000;
/** Peso da estimativa: acima de 1 acha rápido uma solução curta, sem garantir a menor de todas. */
const WEIGHT = 2;

type Node = { bottles: Bottle[]; depth: number; parent: Node | null; move: Pour | null };

/** A ordem das garrafas não importa para saber se a posição já foi vista. */
export function stateKey(bottles: Bottle[]) {
  return bottles
    .map((bottle) => bottle.map((color) => String.fromCharCode(97 + color)).join(""))
    .sort()
    .join("|");
}

/** Faixas de cor que ainda precisam ser unidas: cada jogada une no máximo uma. */
function blocksLeft(bottles: Bottle[]) {
  let blocks = 0;
  const colors = new Set<number>();
  for (const bottle of bottles) {
    bottle.forEach((color, index) => {
      colors.add(color);
      if (index === 0 || bottle[index - 1] !== color) blocks += 1;
    });
  }
  return blocks - colors.size;
}

/** Jogadas até o fim, ou null se não houver solução (ou se ela não aparecer dentro do limite). */
export function solve(start: Bottle[]): Pour[] | null {
  const seen = new Set([stateKey(start)]);
  const buckets: Node[][] = [];
  const push = (node: Node, left: number) => {
    const cost = node.depth + WEIGHT * left;
    (buckets[cost] ??= []).push(node);
  };
  push({ bottles: start, depth: 0, parent: null, move: null }, blocksLeft(start));

  let visited = 0;
  let cost = 0;
  while (cost < buckets.length) {
    const node = buckets[cost]?.pop();
    if (!node) {
      cost += 1;
      continue;
    }
    if (blocksLeft(node.bottles) === 0) {
      const path: Pour[] = [];
      for (let step: Node | null = node; step?.move; step = step.parent) path.unshift(step.move);
      return path;
    }
    visited += 1;
    if (visited > NODE_LIMIT) return null;

    const { bottles } = node;
    const firstEmpty = bottles.findIndex((bottle) => bottle.length === 0);
    for (let from = 0; from < bottles.length; from += 1) {
      for (let to = 0; to < bottles.length; to += 1) {
        if (!pourAmount(bottles, from, to)) continue;
        if (bottles[to].length === 0 && (to !== firstEmpty || topRun(bottles[from]) === bottles[from].length)) continue;
        const next = pour(bottles, from, to);
        const key = stateKey(next);
        if (seen.has(key)) continue;
        seen.add(key);
        const left = blocksLeft(next);
        push({ bottles: next, depth: node.depth + 1, parent: node, move: { from, to } }, left);
        cost = Math.min(cost, node.depth + 1 + WEIGHT * left);
      }
    }
  }
  return null;
}
