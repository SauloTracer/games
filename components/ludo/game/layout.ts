import { BASE, HOME, LAST_TRACK, trackCell } from "@/components/ludo/game/engine";
import type { LudoColor } from "@/components/ludo/game/types";

export type Point = { x: number; y: number };

const line = (from: [number, number], to: [number, number]): Point[] => {
  const [row, column] = from;
  const steps = Math.max(Math.abs(to[0] - row), Math.abs(to[1] - column));
  return Array.from({ length: steps + 1 }, (_, i) => ({
    x: column + Math.sign(to[1] - column) * i,
    y: row + Math.sign(to[0] - row) * i,
  }));
};

/** As 52 casas da trilha (canto superior esquerdo de cada uma, em uma grade 15x15), a partir da saída do vermelho. */
export const TRACK: Point[] = [
  ...line([6, 1], [6, 5]),
  ...line([5, 6], [0, 6]),
  { x: 7, y: 0 },
  ...line([0, 8], [5, 8]),
  ...line([6, 9], [6, 14]),
  { x: 14, y: 7 },
  ...line([8, 14], [8, 9]),
  ...line([9, 8], [14, 8]),
  { x: 7, y: 14 },
  ...line([14, 6], [9, 6]),
  ...line([8, 5], [8, 0]),
  { x: 0, y: 7 },
  { x: 0, y: 6 },
];

/** Corredor final de cada cor, da entrada até a casa ao lado do centro. */
export const HOME_LANE: Point[][] = [
  line([7, 1], [7, 5]),
  line([1, 7], [5, 7]),
  line([7, 13], [7, 9]),
  line([13, 7], [9, 7]),
];

/** Canto superior esquerdo de cada base 6x6. */
export const BASE_ORIGIN: Point[] = [
  { x: 0, y: 0 },
  { x: 9, y: 0 },
  { x: 9, y: 9 },
  { x: 0, y: 9 },
];

const BASE_SLOTS: Point[] = [
  { x: 2, y: 2 },
  { x: 4, y: 2 },
  { x: 2, y: 4 },
  { x: 4, y: 4 },
];
const HOME_CENTER: Point[] = [
  { x: 6.5, y: 7.5 },
  { x: 7.5, y: 6.5 },
  { x: 8.5, y: 7.5 },
  { x: 7.5, y: 8.5 },
];

export const baseSlots = (color: LudoColor, count: number): Point[] =>
  (count === 2 ? [BASE_SLOTS[0], BASE_SLOTS[3]] : BASE_SLOTS).map((slot) => ({
    x: BASE_ORIGIN[color].x + slot.x,
    y: BASE_ORIGIN[color].y + slot.y,
  }));

export type PlacedPiece = Point & { color: LudoColor; index: number; scale: number };

/** Centro e escala de cada peça; as que dividem a mesma casa se encolhem lado a lado. */
export function placePieces(pieces: number[][]): PlacedPiece[] {
  const groups = new Map<string, { color: LudoColor; index: number }[]>();
  const centers = new Map<string, Point>();
  const placed: PlacedPiece[] = [];

  pieces.forEach((list, colorIndex) => {
    const color = colorIndex as LudoColor;
    list.forEach((progress, index) => {
      if (progress === BASE) {
        placed.push({ color, index, scale: 1.25, ...baseSlots(color, list.length)[index] });
        return;
      }
      const cell = trackCell(color, progress);
      const key = cell !== null ? `t${cell}` : `h${color}-${progress}`;
      const center =
        progress === HOME
          ? HOME_CENTER[color]
          : (() => {
              const corner = cell !== null ? TRACK[cell] : HOME_LANE[color][progress - LAST_TRACK - 1];
              return { x: corner.x + 0.5, y: corner.y + 0.5 };
            })();
      centers.set(key, center);
      groups.set(key, [...(groups.get(key) ?? []), { color, index }]);
    });
  });

  groups.forEach((group, key) => {
    const center = centers.get(key)!;
    const columns = Math.ceil(Math.sqrt(group.length));
    const rows = Math.ceil(group.length / columns);
    const gap = columns === 1 ? 0 : columns === 2 ? 0.42 : 0.9 / columns;
    const scale = columns === 1 ? 1 : columns === 2 ? 0.68 : 1.35 / columns;
    group.forEach((piece, position) => {
      const column = position % columns;
      const row = Math.floor(position / columns);
      placed.push({
        ...piece,
        scale,
        x: center.x + (column - (columns - 1) / 2) * gap,
        y: center.y + (row - (rows - 1) / 2) * gap,
      });
    });
  });

  // Ordem fixa, para o React manter cada peça no mesmo elemento e a transição funcionar.
  return placed.sort((a, b) => a.color - b.color || a.index - b.index);
}
