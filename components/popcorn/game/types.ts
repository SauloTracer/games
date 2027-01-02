export type Direction = "up" | "down" | "left" | "right";
/** tree bloqueia tudo; pond bloqueia quem anda, mas a pipoca voa por cima; hay é o fardo de feno que se desmancha. */
export type Tile = "ground" | "tree" | "pond" | "hay";
export type ItemKind = "gold" | "butter" | "cob" | "pepper" | "heart";
export type PestKind = "ant" | "snail" | "crow";
export type PopcornDifficulty = "easy" | "normal" | "hard";
export type PopcornScreen = "menu" | "settings" | "playing" | "paused" | "stage-clear" | "finished" | "game-over";

export type PopcornSettings = { volume: number; muted: boolean; difficulty: PopcornDifficulty };

export type PopcornInput = { direction: Direction | null; plant: boolean; roll: boolean };

/** Quem anda vai de uma casa (x, y) para a vizinha (toX, toY); progress vai de 0 a 1. */
export type Mover = { x: number; y: number; toX: number; toY: number; progress: number; facing: Direction };

export type Player = Mover & {
  rolling: boolean;
  /** Segundos até poder rolar de novo. */
  rollCooldown: number;
  /** Segundos de proteção depois de se machucar. */
  safe: number;
  reach: number;
  maxCobs: number;
  speed: number;
};

export type Pest = Mover & {
  id: number;
  kind: PestKind;
  /** Quantas porções de pipoca ainda faltam para ficar satisfeito. */
  hunger: number;
  /** Pausa (comendo ou recolhido no casco). */
  pause: number;
  /** Depois de satisfeito, cochila por este tempo e some. */
  nap: number | null;
};

export type PlantedCob = { x: number; y: number; time: number; reach: number };

export type PopcornWorld = {
  tiles: Tile[];
  hidden: Map<number, ItemKind>;
  items: Map<number, ItemKind>;
  /** Segundos em que a casa ainda está quente (estouro). */
  heat: number[];
  /** Segundos até a pipoca caída murchar. */
  popcorn: number[];
  player: Player;
  pests: Pest[];
  cobs: PlantedCob[];
  burrow: number;
  gold: number;
  goldTotal: number;
  score: number;
  lives: number;
  stage: number;
  elapsed: number;
  timeBonus: number;
  /** Pipocas que ainda valem pontos nesta fase (evita juntar pontos sem fim). */
  popcornLeft: number;
  pestSpeed: number;
  difficulty: PopcornDifficulty;
  status: "playing" | "clear" | "over";
};

export type PopcornEvents = {
  planted: boolean;
  popped: boolean;
  rolled: boolean;
  hurt: boolean;
  ate: boolean;
  item: ItemKind | null;
  napped: boolean;
  opened: boolean;
};

export type PopcornStage = { map: string[]; gold: number };
