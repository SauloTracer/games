import type { Card } from "@/components/solitaire/game/types";

export type { Card, Suit } from "@/components/solitaire/game/types";

export type FreecellState = {
  /** Número da partida: a mesma numeração dá sempre a mesma distribuição. */
  deal: number;
  /** Quatro células livres, cada uma com no máximo uma carta. */
  cells: Array<Card | null>;
  /** Quatro fundações; cada uma aceita um naipe, definido pelo Ás que entrar primeiro. */
  foundations: Card[][];
  /** Oito colunas, todas as cartas abertas; o último item é a carta do topo. */
  tableau: Card[][];
  moves: number;
};

export type FreecellSource = { zone: "cell"; index: number } | { zone: "tableau"; index: number; cardIndex: number };

export type FreecellTarget = { zone: "cell" | "foundation" | "tableau"; index: number };

export type FreecellMove = { source: FreecellSource; target: FreecellTarget };

export type FreecellScreen = "menu" | "settings" | "playing" | "victory";

export type FreecellSettings = {
  soundEnabled: boolean;
  /** Tocar em uma carta a manda sozinha para o melhor destino. */
  tapToMove: boolean;
  /** Cartas que não fazem mais falta nas colunas sobem sozinhas para as fundações. */
  autoFoundation: boolean;
};

export type FreecellRecord = {
  played: number;
  wins: number;
  bestTimeSeconds: number | null;
  bestMoves: number | null;
};

export type FreecellResult = {
  deal: number;
  elapsedSeconds: number;
  moves: number;
};

/** Partida em andamento salva no navegador, para continuar depois de recarregar a página. */
export type FreecellSavedGame = {
  state: FreecellState;
  elapsedSeconds: number;
};
