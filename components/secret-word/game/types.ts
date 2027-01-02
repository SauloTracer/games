export type WordLength = 4 | 5 | 6;
/** right = letra no lugar certo; moved = está na palavra, em outro lugar; absent = não está na palavra. */
export type LetterMark = "right" | "moved" | "absent";
export type SecretWordMode = "free" | "daily";
export type SecretWordScreen = "menu" | "settings" | "game";

export type SecretWordSettings = {
  length: WordLength;
  soundEnabled: boolean;
  /** Teclado da tela em ordem alfabética, em vez da ordem do computador. */
  alphabetical: boolean;
  /** Aceita qualquer combinação de letras como tentativa, sem conferir no dicionário. */
  anyLetters: boolean;
};

export type SecretWordRound = {
  mode: SecretWordMode;
  /** Dia do desafio (AAAA-MM-DD); null nas partidas livres. */
  date: string | null;
  length: WordLength;
  /** Com acentos, do jeito que aparece no fim. */
  answer: string;
  guesses: string[];
  /** Posição revelada pela dica, se foi pedida. */
  hintIndex: number | null;
};

export type SecretWordRecord = {
  played: number;
  wins: number;
  streak: number;
  bestStreak: number;
  /** Menor número de tentativas em uma vitória sem dica. */
  bestAttempts: number | null;
};
