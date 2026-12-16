export type Disc = 0 | 1 | 2; // 0 vazio, 1 pretas, 2 brancas
export type Player = 1 | 2;
export type Board = Disc[];

export type ReversiScreen = "menu" | "settings" | "playing" | "finished";
export type ReversiMode = "cpu" | "local";
export type ReversiDifficulty = "easy" | "medium" | "hard";
/** Cor do jogador humano contra o computador ("random" sorteia a cada partida). */
export type ReversiColorChoice = "black" | "white" | "random";

export type ReversiSettings = {
  mode: ReversiMode;
  difficulty: ReversiDifficulty;
  color: ReversiColorChoice;
  showHints: boolean;
  soundEnabled: boolean;
};

export type ReversiRecord = {
  wins: number;
  losses: number;
  draws: number;
  /** Maior diferença de peças numa vitória. */
  bestMargin: number | null;
};

export type ReversiSnapshot = {
  board: Board;
  turn: Player;
  lastMove: number | null;
  flipped: number[];
};

export type ReversiResult = {
  mode: ReversiMode;
  difficulty: ReversiDifficulty;
  black: number;
  white: number;
  /** Cor do humano no modo contra o computador. */
  human: Player | null;
  winner: Player | 0;
};
