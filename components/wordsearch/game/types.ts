export type WordsearchScreen = "menu" | "settings" | "playing" | "victory";

export type WordsearchDifficulty = "easy" | "medium" | "hard";

/** "random" sorteia um tema a cada partida. */
export type WordsearchThemeChoice = WordsearchThemeId | "random";

export type WordsearchThemeId =
  | "animals"
  | "fruits"
  | "countries"
  | "sports"
  | "professions"
  | "body"
  | "home"
  | "nature";

export type WordsearchSettings = {
  difficulty: WordsearchDifficulty;
  theme: WordsearchThemeChoice;
  soundEnabled: boolean;
};

export type CellPosition = { row: number; col: number };

export type PlacedWord = {
  /** Palavra como aparece na lista (com acentos). */
  label: string;
  /** Letras usadas na grade (maiúsculas, sem acentos nem espaços). */
  letters: string;
  start: CellPosition;
  /** Passo em linha/coluna entre uma letra e a próxima (-1, 0 ou 1). */
  dr: number;
  dc: number;
};

export type WordsearchPuzzle = {
  size: number;
  grid: string[][];
  words: PlacedWord[];
  theme: WordsearchThemeId;
};

export type WordsearchRecord = {
  bestTimeSeconds: number | null;
  completed: number;
};

export type WordsearchResult = {
  difficulty: WordsearchDifficulty;
  theme: WordsearchThemeId;
  elapsedSeconds: number;
  hints: number;
};
