import type { BoxesWorldId } from "@/components/boxes/game/levels";

export type { BoxesWorldId };

export type BoxesScreen = "menu" | "playing" | "victory";

export type Direction = "up" | "down" | "left" | "right";

export type ButtonColor = "red" | "blue";

/** Casas fixas do mapa. Caixas, pedras e o jogador ficam à parte, no estado. */
export type Tile =
  | { kind: "outside" }
  | { kind: "wall" }
  | { kind: "floor" }
  | { kind: "goal" }
  | { kind: "button"; color: ButtonColor }
  /** Parede que some enquanto um botão da mesma cor estiver apertado por uma caixa. */
  | { kind: "door"; color: ButtonColor }
  /** Ímã embutido na parede: puxa (pull) ou empurra as caixas da linha/coluna para onde olha. */
  | { kind: "magnet"; facing: Direction; pull: boolean };

/** box: caixa comum. ice: desliza até bater. stone: empurra igual, mas não conta para vencer. */
export type BoxKind = "box" | "ice" | "stone";

export type BoxesLevel = {
  id: string;
  world: BoxesWorldId;
  index: number;
  /** Posição da fase dentro do mundo, a partir de 1. */
  number: number;
  width: number;
  height: number;
  tiles: Tile[];
  /** Tipo de cada caixa; a ordem é a mesma de `BoxesState.boxes`. */
  boxKinds: BoxKind[];
  boxes: number[];
  player: number;
  magnets: { position: number; facing: Direction; pull: boolean }[];
};

/** Estado de uma partida. As caixas mantêm a ordem para poderem ser animadas uma a uma. */
export type BoxesState = {
  player: number;
  boxes: number[];
  moves: number;
  pushes: number;
  facing: Direction;
};

export type BoxesRecord = {
  bestMoves: number | null;
  bestPushes: number | null;
  bestTimeSeconds: number | null;
};

export type BoxesSettings = {
  soundEnabled: boolean;
};

export type BoxesResult = {
  levelIndex: number;
  moves: number;
  pushes: number;
  elapsedSeconds: number;
};
