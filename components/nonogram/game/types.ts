export type NonogramScreen = "menu" | "settings" | "playing" | "victory";

/** Tamanhos de tabuleiro (lado). */
export type NonogramSize = 5 | 10 | 15;

/** Estado de uma casa no tabuleiro do jogador: 0 vazia, 1 pintada, 2 marcada com X. */
export type CellState = 0 | 1 | 2;

/** Ferramenta ativa: pintar a casa ou marcar com X (certeza de que fica vazia). */
export type NonogramTool = "fill" | "cross";

export type NonogramSettings = {
  size: NonogramSize;
  soundEnabled: boolean;
  /** Destaca na hora as casas pintadas por engano. */
  showMistakes: boolean;
};

export type NonogramPuzzle = {
  size: NonogramSize;
  /** Solução, linha por linha (true = pintada). */
  solution: boolean[];
  rowClues: number[][];
  colClues: number[][];
  /** Semente usada para gerar o puzzle (o desafio do dia usa a data). */
  seed: number;
  daily: string | null;
};

export type NonogramRecord = {
  bestTimeSeconds: number | null;
  solved: number;
};

export type NonogramResult = {
  size: NonogramSize;
  elapsedSeconds: number;
  daily: string | null;
};

/** Partida em andamento guardada no navegador. */
export type NonogramSave = {
  size: NonogramSize;
  seed: number;
  daily: string | null;
  cells: CellState[];
  elapsedSeconds: number;
  hintsUsed?: number;
};
