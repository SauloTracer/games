import type { Language } from "@/lib/i18n";

export type CrosswordDifficulty = "easy" | "medium" | "hard";
export type CrosswordDirection = "across" | "down";
export type CrosswordScreen = "menu" | "settings" | "playing" | "victory";

export type BankWord = { answer: string; clue: string };

export type CrosswordEntry = {
  number: number;
  direction: CrosswordDirection;
  /** Índices das casas (linha × colunas + coluna), na ordem de leitura. */
  cells: number[];
  clue: string;
};

export type CrosswordPuzzle = {
  language: Language;
  difficulty: CrosswordDifficulty;
  rows: number;
  cols: number;
  /** Letra certa de cada casa (maiúscula, sem acento); null nas casas sem palavra. */
  solution: Array<string | null>;
  entries: CrosswordEntry[];
  /** Data (AAAA-MM-DD) quando é o desafio do dia. */
  daily: string | null;
};

export type CrosswordSettings = {
  difficulty: CrosswordDifficulty;
  showErrors: boolean;
  soundEnabled: boolean;
};

/** `bestTimeSeconds` só conta partidas sem letras reveladas. */
export type CrosswordRecord = { bestTimeSeconds: number | null; solved: number };
export type CrosswordRecords = Partial<Record<CrosswordDifficulty, CrosswordRecord>>;

export type CrosswordResult = {
  difficulty: CrosswordDifficulty;
  elapsedSeconds: number;
  revealed: number;
  daily: string | null;
};

export type CrosswordSave = {
  puzzle: CrosswordPuzzle;
  letters: string[];
  revealed: number[];
  elapsedSeconds: number;
};
