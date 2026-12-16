export type MemoryScreen = "menu" | "settings" | "playing" | "victory";

/** Tamanhos de tabuleiro disponíveis (colunas x linhas). */
export type MemoryLevel = "easy" | "medium" | "hard" | "expert";

export type MemorySettings = {
  level: MemoryLevel;
  soundEnabled: boolean;
  animationsEnabled: boolean;
};

export type MemoryCard = {
  /** Posição única da carta no baralho embaralhado. */
  id: number;
  /** Índice do símbolo; as duas cartas de um par têm o mesmo. */
  symbol: number;
  matched: boolean;
};

export type MemoryBoard = {
  cards: MemoryCard[];
  /** Cartas viradas para cima que ainda não formaram par (0, 1 ou 2). */
  open: number[];
  /** Jogadas = pares de cartas virados. */
  moves: number;
  matchedPairs: number;
};

export type MemoryFlipEvent = "flip" | "match" | "mismatch" | "win";

export type MemoryRecord = {
  bestTimeSeconds: number | null;
  bestMoves: number | null;
};

export type MemoryResult = {
  level: MemoryLevel;
  elapsedSeconds: number;
  moves: number;
};
