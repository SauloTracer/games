export type Game2048Screen = "menu" | "settings" | "playing" | "won" | "over";

export type Direction = "up" | "down" | "left" | "right";

export type Tile = {
  id: number;
  value: number;
  row: number;
  col: number;
  /** Apareceu nesta jogada (animação de entrada). */
  isNew?: boolean;
  /** Resultado de uma junção nesta jogada (animação de "pulo"). */
  merged?: boolean;
};

export type BoardState = {
  size: number;
  tiles: Tile[];
  /** Peças que se juntaram e somem depois da animação de deslize. */
  ghosts: Tile[];
  score: number;
  moves: number;
  nextId: number;
  /** O jogador já chegou a 2048 e escolheu continuar. */
  keepPlaying: boolean;
};

export type Game2048Settings = {
  boardSize: number;
  soundEnabled: boolean;
  animationsEnabled: boolean;
};

export type Game2048Record = {
  bestScore: number;
  bestTile: number;
};

export type Game2048Result = {
  boardSize: number;
  score: number;
  bestTile: number;
  moves: number;
};
