export type MinesweeperScreen = "menu" | "settings" | "playing" | "victory" | "defeat";

export type MinesweeperDifficulty = "easy" | "medium" | "hard";

/** Ferramenta do toque/clique principal: revelar a casa ou marcar com bandeira. */
export type MinesweeperTool = "reveal" | "flag";

export type MinesweeperCell = {
  mine: boolean;
  /** Minas nas 8 casas vizinhas. */
  adjacent: number;
  revealed: boolean;
  flagged: boolean;
  /** A mina que foi clicada e encerrou a partida. */
  exploded: boolean;
};

export type MinesweeperBoard = {
  rows: number;
  cols: number;
  mines: number;
  /** As minas só são sorteadas no primeiro clique, para ele nunca cair numa mina. */
  minesPlaced: boolean;
  cells: MinesweeperCell[];
};

export type MinesweeperSettings = {
  difficulty: MinesweeperDifficulty;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

export type MinesweeperRecord = {
  bestTimeSeconds: number | null;
  wins: number;
  played: number;
};

export type MinesweeperResult = {
  difficulty: MinesweeperDifficulty;
  elapsedSeconds: number;
  won: boolean;
};
