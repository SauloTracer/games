export type TakuzuScreen = "menu" | "settings" | "playing" | "victory";

export type TakuzuDifficulty = "easy" | "medium" | "hard";

/** Valor de uma casa: -1 vazia, 0 ou 1. */
export type CellValue = -1 | 0 | 1;

export type TakuzuSettings = {
  boardSize: number;
  difficulty: TakuzuDifficulty;
  soundEnabled: boolean;
  /** Destaca trios, excesso de símbolos e linhas repetidas assim que aparecem. */
  showErrors: boolean;
};

export type TakuzuPuzzle = {
  size: number;
  difficulty: TakuzuDifficulty;
  /** Casas dadas pelo puzzle (-1 nas casas livres), linha a linha. */
  givens: CellValue[];
  solution: (0 | 1)[];
};

export type TakuzuRecord = {
  bestTimeSeconds: number | null;
  solved: number;
};

export type TakuzuResult = {
  boardSize: number;
  difficulty: TakuzuDifficulty;
  elapsedSeconds: number;
};

/** Partida em andamento, salva para continuar depois de recarregar a página. */
export type TakuzuSave = {
  puzzle: TakuzuPuzzle;
  cells: CellValue[];
  elapsedSeconds: number;
};
