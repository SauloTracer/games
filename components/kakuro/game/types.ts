export type KakuroDifficulty = "easy" | "medium" | "hard";

/**
 * Casa do tabuleiro.
 * - "block": casa preta. `down`/`across` são as somas pedidas para a sequência que começa logo
 *   abaixo/à direita dela (null quando não há sequência ali).
 * - "entry": casa branca, a ser preenchida com um dígito de 1 a 9.
 */
export type KakuroCell =
  | { kind: "block"; down: number | null; across: number | null }
  | { kind: "entry"; solution: number };

/** Sequência de casas brancas (horizontal ou vertical) que precisa somar `sum` sem repetir dígitos. */
export type KakuroRun = {
  direction: "across" | "down";
  sum: number;
  cells: number[];
};

export type KakuroPuzzle = {
  rows: number;
  cols: number;
  /** Casas em ordem de linha (índice = linha * cols + coluna). */
  cells: KakuroCell[];
  runs: KakuroRun[];
  /** Para cada casa branca, o índice da sequência horizontal e da vertical em `runs` (-1 nas pretas). */
  acrossRunOf: number[];
  downRunOf: number[];
};

export type KakuroScreen = "menu" | "settings" | "playing" | "victory";

export type KakuroSettings = {
  difficulty: KakuroDifficulty;
  /** Pinta de vermelho as sequências completas com soma errada ou dígitos repetidos. */
  showErrors: boolean;
  soundEnabled: boolean;
};

export type KakuroRecord = {
  bestTimeSeconds: number | null;
  solved: number;
};

export type KakuroResult = {
  difficulty: KakuroDifficulty;
  elapsedSeconds: number;
};

/** Partida em andamento, salva no navegador para continuar depois. */
export type KakuroSave = {
  difficulty: KakuroDifficulty;
  puzzle: KakuroPuzzle;
  values: number[];
  notes: number[];
  elapsedSeconds: number;
};
