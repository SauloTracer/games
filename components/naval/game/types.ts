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

/** Tiros de uma mesma rodada e quantos deles acertaram. */
export type Volley = { cells: number[]; hits: number };

/** O mar de um dos lados: os navios dele e os tiros que recebeu. */
export type Sea = {
  ships: Ship[];
  shots: ShotMark[];
  volleys: Volley[];
};

/** O que quem atira sabe de uma casa. "unsure": já atirou ali, mas não sabe se foi um dos tiros que acertaram. */
export type KnownMark = ShotMark | "unsure";

export type Knowledge = {
  marks: KnownMark[];
  /** Rodadas ainda com dúvida: as casas "unsure" de cada uma e quantas delas são acertos. */
  doubts: Array<{ volley: number; cells: number[]; hits: number }>;
};

export type NavalRules = {
  /** Navios podem ficar encostados uns nos outros. */
  allowTouching: boolean;
  /** Quem acerta atira de novo. */
  hitAgain: boolean;
  /** Tiros por rodada. */
  shotsPerTurn: 1 | 3;
  /** Mostra quais tiros acertaram. Desligado, só se sabe quantos acertaram na rodada. */
  showHits: boolean;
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

export type VolleyResult = {
  sea: Sea;
  hits: number;
  /** Navios afundados nesta rodada. */
  sunk: Ship[];
};

export type NavalEvent = {
  by: NavalPlayer;
  cells: number[];
  hits: number;
  ships: ShipId[];
};

export type NavalRecord = {
  wins: number;
  losses: number;
  /** Menor número de tiros numa vitória. */
  bestShots: number | null;
};
