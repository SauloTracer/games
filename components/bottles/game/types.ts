/** Garrafa: cores de baixo para cima (índices da paleta). */
export type Bottle = number[];

export type BottlesDifficulty = "easy" | "medium" | "hard" | "expert";
export type BottlesScreen = "menu" | "settings" | "playing" | "victory";

export type Pour = { from: number; to: number };

export type BottlesSettings = {
  difficulty: BottlesDifficulty;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  symbolsEnabled: boolean;
};

/** Menor número de jogadas por fase concluída; null = concluída só com a garrafa extra. */
export type BottlesProgress = Record<BottlesDifficulty, Record<string, number | null>>;

/** Partida em andamento: a fase é refeita pelo número e as jogadas são repetidas. */
export type BottlesSave = {
  difficulty: BottlesDifficulty;
  level: number;
  pours: [number, number][];
  extra: boolean;
  elapsedSeconds: number;
};

export type BottlesResult = {
  difficulty: BottlesDifficulty;
  level: number;
  moves: number;
  elapsedSeconds: number;
  extra: boolean;
  newRecord: boolean;
};
