export type LightsScreen = "menu" | "settings" | "playing" | "victory";

export type LightsSettings = {
  boardSize: number;
  soundEnabled: boolean;
  animationsEnabled: boolean;
};

export type LightsRecord = {
  bestTimeSeconds: number | null;
  bestMoves: number | null;
};

export type LightsResult = {
  boardSize: number;
  elapsedSeconds: number;
  moves: number;
  /** Menor número de toques que resolvia a fase quando ela começou. */
  par: number;
  hintsUsed: number;
};
