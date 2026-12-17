export type FloodScreen = "menu" | "settings" | "playing" | "victory" | "defeat";

export type FloodLevelId = "small" | "medium" | "large" | "huge";

export type FloodLevel = {
  id: FloodLevelId;
  size: number;
  colors: number;
};

export type FloodSettings = {
  level: FloodLevelId;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  /** Mostra um símbolo em cada cor, para quem tem dificuldade de distinguir cores. */
  symbolsEnabled: boolean;
};

export type FloodRecord = {
  bestMoves: number | null;
  bestTimeSeconds: number | null;
  wins: number;
};

export type FloodResult = {
  level: FloodLevelId;
  won: boolean;
  moves: number;
  moveLimit: number;
  elapsedSeconds: number;
};
