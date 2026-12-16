export type SenhaScreen = "menu" | "settings" | "playing" | "won" | "lost";

export type SenhaDifficulty = "easy" | "medium" | "hard";

export type SenhaLevel = {
  /** Quantidade de pinos da senha. */
  length: number;
  /** Quantidade de cores disponíveis. */
  colors: number;
  /** Número máximo de tentativas. */
  maxAttempts: number;
  /** Se a senha pode repetir cores. */
  allowRepeats: boolean;
};

/** Resultado de uma tentativa: `exact` = cor e posição certas; `partial` = cor certa em outra posição. */
export type SenhaFeedback = {
  exact: number;
  partial: number;
};

/** Uma cor é o índice dela na paleta (0, 1, 2...). `null` marca um pino ainda vazio. */
export type SenhaPeg = number | null;

export type SenhaAttempt = {
  guess: number[];
  feedback: SenhaFeedback;
};

export type SenhaSettings = {
  difficulty: SenhaDifficulty;
  soundEnabled: boolean;
  /** Mostra o número de cada cor dentro do pino, para não depender só da cor. */
  showNumbers: boolean;
};

export type SenhaRecord = {
  bestAttempts: number | null;
  bestTimeSeconds: number | null;
  wins: number;
  played: number;
};

export type SenhaResult = {
  difficulty: SenhaDifficulty;
  won: boolean;
  attempts: number;
  elapsedSeconds: number;
  feedbacks: SenhaFeedback[];
};

/** Partida em andamento, salva para continuar depois de recarregar a página. */
export type SenhaSave = {
  difficulty: SenhaDifficulty;
  secret: number[];
  attempts: SenhaAttempt[];
  current: SenhaPeg[];
  elapsedSeconds: number;
};
