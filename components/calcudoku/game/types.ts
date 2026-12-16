export type CalcudokuScreen = "menu" | "settings" | "playing" | "victory";

export type CalcudokuDifficulty = "easy" | "medium" | "hard" | "expert";

/** "=" é a gaiola de uma casa só: o número já vem dado. */
export type CageOperation = "+" | "-" | "*" | "/" | "=";

export type Cage = {
  /** Índices das casas (linha * tamanho + coluna). */
  cells: number[];
  operation: CageOperation;
  target: number;
};

export type CalcudokuPuzzle = {
  size: number;
  cages: Cage[];
  /** Solução única, casa a casa. */
  solution: number[];
};

export type CalcudokuSettings = {
  difficulty: CalcudokuDifficulty;
  showConflicts: boolean;
  soundEnabled: boolean;
};

export type CalcudokuRecord = {
  bestTimeSeconds: number | null;
  solved: number;
};

export type CalcudokuResult = {
  difficulty: CalcudokuDifficulty;
  size: number;
  elapsedSeconds: number;
  hints: number;
};
