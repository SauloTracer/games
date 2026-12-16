import type { MahjongLayoutId, TileSlot } from "@/components/mahjong/game/types";

/** Um retângulo de peças lado a lado a partir de (x0, y0), em meias peças. */
function rect(x0: number, y0: number, cols: number, rows: number, z: number): TileSlot[] {
  const slots: TileSlot[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      slots.push({ x: x0 + col * 2, y: y0 + row * 2, z });
    }
  }
  return slots;
}

function without(slots: TileSlot[], removed: Array<[number, number, number]>) {
  return slots.filter((slot) => !removed.some(([x, y, z]) => slot.x === x && slot.y === y && slot.z === z));
}

/** Leva o canto superior esquerdo para (0, 0). */
function normalize(slots: TileSlot[]) {
  const minX = Math.min(...slots.map((slot) => slot.x));
  const minY = Math.min(...slots.map((slot) => slot.y));
  return slots.map((slot) => ({ x: slot.x - minX, y: slot.y - minY, z: slot.z }));
}

/** Pirâmide: 82 peças em degraus, boa para começar e para telas pequenas. */
const piramide = normalize([
  ...rect(0, 0, 8, 6, 0),
  ...rect(2, 2, 6, 4, 1),
  ...rect(4, 4, 4, 2, 2),
  { x: 5, y: 5, z: 3 },
  { x: 9, y: 5, z: 3 },
]);

/** Fortaleza: 92 peças, com torres nos cantos e asas que abrem as pontas da fileira do meio. */
const fortaleza = normalize([
  ...rect(0, 0, 10, 6, 0),
  { x: -2, y: 5, z: 0 },
  { x: 20, y: 5, z: 0 },
  ...rect(0, 0, 2, 2, 1),
  ...rect(16, 0, 2, 2, 1),
  ...rect(0, 8, 2, 2, 1),
  ...rect(16, 8, 2, 2, 1),
  ...rect(6, 4, 4, 2, 1),
  { x: 1, y: 1, z: 2 },
  { x: 17, y: 1, z: 2 },
  { x: 1, y: 9, z: 2 },
  { x: 17, y: 9, z: 2 },
  { x: 7, y: 5, z: 2 },
  { x: 11, y: 5, z: 2 },
]);

/** Muralha: 148 peças em quatro camadas, com a segunda camada deslocada meia peça. */
const muralha = normalize([
  ...without(rect(0, 0, 12, 8, 0), [
    [0, 0, 0],
    [22, 0, 0],
    [0, 14, 0],
    [22, 14, 0],
  ]),
  ...rect(3, 3, 8, 5, 1),
  ...rect(7, 5, 4, 3, 2),
  { x: 8, y: 6, z: 3 },
  { x: 12, y: 6, z: 3 },
  { x: 8, y: 8, z: 3 },
  { x: 12, y: 8, z: 3 },
]);

export const MAHJONG_LAYOUTS: Record<MahjongLayoutId, TileSlot[]> = { piramide, fortaleza, muralha };

export const MAHJONG_LAYOUT_IDS: MahjongLayoutId[] = ["piramide", "fortaleza", "muralha"];

/** Tamanho da montagem em meias peças (largura e altura da caixa que a contém). */
export function layoutBounds(slots: TileSlot[]) {
  return {
    width: Math.max(...slots.map((slot) => slot.x)) + 2,
    height: Math.max(...slots.map((slot) => slot.y)) + 2,
    depth: Math.max(...slots.map((slot) => slot.z)) + 1,
  };
}
