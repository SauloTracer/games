export const COLUMNS = 7;
export const ROWS = 6;
export const CONNECT = 4;

/** 0 = vazio, 1 = primeiro jogador, 2 = segundo jogador. */
export type Cell = 0 | 1 | 2;
export type Player = 1 | 2;

/** Tabuleiro linha a linha, de cima para baixo: índice = linha * COLUMNS + coluna. */
export type Board = Cell[];

export type Ligue4Screen = "menu" | "settings" | "playing" | "over";
export type Ligue4Mode = "cpu" | "local";
export type Ligue4Difficulty = "easy" | "medium" | "hard";
/** Quem começa contra o computador: você, o computador ou alternando a cada partida. */
export type Ligue4Starter = "player" | "cpu" | "alternate";

export type Ligue4Settings = {
  mode: Ligue4Mode;
  difficulty: Ligue4Difficulty;
  starter: Ligue4Starter;
  soundEnabled: boolean;
  animationsEnabled: boolean;
};

export type Ligue4Record = {
  wins: number;
  losses: number;
  draws: number;
  streak: number;
  bestStreak: number;
  /** Vitória com menos peças suas no tabuleiro. */
  fastestWin: number | null;
};

export type Ligue4Outcome = { winner: Player | null; line: number[] };

export type Ligue4Result = {
  mode: Ligue4Mode;
  difficulty: Ligue4Difficulty;
  /** "win"/"loss" do ponto de vista do humano contra o computador; no modo local, quem venceu. */
  outcome: "win" | "loss" | "draw" | "p1" | "p2";
  moves: number;
};
