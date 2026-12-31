export type NavalDifficulty = "easy" | "medium" | "hard";
export type NavalScreen = "menu" | "settings" | "placing" | "playing" | "finished";

/** Quem está jogando: a pessoa ou o computador. */
export type NavalPlayer = "human" | "cpu";

export type ShipId = "carrier" | "battleship" | "cruiser" | "submarine" | "destroyer";

export type Ship = {
  id: ShipId;
  size: number;
  /** Casa da proa (a de cima ou a da esquerda). */
  row: number;
  col: number;
  horizontal: boolean;
};

/** O que já se sabe de cada casa: nada, tiro na água, acerto, ou água deduzida ao redor de um navio afundado. */
export type ShotMark = "none" | "miss" | "hit" | "clear";

/** O mar de um dos lados: os navios dele e os tiros que recebeu. */
export type Sea = {
  ships: Ship[];
  shots: ShotMark[];
};

export type NavalRules = {
  /** Navios podem ficar encostados uns nos outros. */
  allowTouching: boolean;
  /** Quem acerta atira de novo. */
  hitAgain: boolean;
};

export type NavalSettings = NavalRules & {
  difficulty: NavalDifficulty;
  soundEnabled: boolean;
};

/** Partida em andamento. Guarda o próprio nível e as regras, para os ajustes não mudarem uma partida já começada. */
export type NavalMatch = {
  difficulty: NavalDifficulty;
  rules: NavalRules;
  /** Mar da pessoa (onde o computador atira). */
  human: Sea;
  /** Mar do computador (onde a pessoa atira). */
  cpu: Sea;
  turn: NavalPlayer;
  winner: NavalPlayer | null;
};

export type ShotResult = {
  sea: Sea;
  outcome: "miss" | "hit" | "sunk";
  /** Navio afundado por este tiro. */
  sunk: Ship | null;
};

export type NavalEvent = {
  by: NavalPlayer;
  index: number;
  outcome: ShotResult["outcome"];
  ship: ShipId | null;
};

export type NavalRecord = {
  wins: number;
  losses: number;
  /** Menor número de tiros numa vitória. */
  bestShots: number | null;
};
