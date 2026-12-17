export type Suit = "spades" | "hearts" | "diamonds" | "clubs";

export type Card = {
  /** Identificador estável (ex.: "hearts-12"), usado como key e no arrasto. */
  id: string;
  suit: Suit;
  /** 1 = Ás, 11 = Valete, 12 = Dama, 13 = Rei. */
  rank: number;
  faceUp: boolean;
};

export type DrawCount = 1 | 3;

export type SolitaireState = {
  stock: Card[];
  waste: Card[];
  /** Quatro fundações; cada uma aceita um naipe, definido pelo Ás que entrar primeiro. */
  foundations: Card[][];
  /** Sete colunas; o último item de cada coluna é a carta do topo. */
  tableau: Card[][];
  drawCount: DrawCount;
  moves: number;
};

export type CardSource =
  | { zone: "waste" }
  | { zone: "foundation"; index: number }
  | { zone: "tableau"; index: number; cardIndex: number };

export type CardTarget = { zone: "foundation"; index: number } | { zone: "tableau"; index: number };

export type SolitaireScreen = "menu" | "settings" | "playing" | "victory";

export type SolitaireSettings = {
  drawCount: DrawCount;
  soundEnabled: boolean;
  /** Tocar em uma carta a manda sozinha para o melhor destino. */
  tapToMove: boolean;
};

export type SolitaireRecord = {
  played: number;
  wins: number;
  bestTimeSeconds: number | null;
  bestMoves: number | null;
};

export type SolitaireResult = {
  drawCount: DrawCount;
  elapsedSeconds: number;
  moves: number;
};

/** Partida em andamento salva no navegador, para continuar depois de recarregar a página. */
export type SolitaireSavedGame = {
  state: SolitaireState;
  elapsedSeconds: number;
};
