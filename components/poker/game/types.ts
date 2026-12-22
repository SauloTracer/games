import type { Suit } from "@/components/solitaire/game/types";

/** Carta do baralho; `rank` vai de 2 a 14 (ás). */
export type PokerCard = { rank: number; suit: Suit };

export type PokerDifficulty = "easy" | "medium" | "hard";
/** Ritmo dos blinds: de quantas em quantas mãos eles sobem. */
export type PokerBlindPace = "fast" | "normal" | "fixed";
export type PokerSpeed = "normal" | "fast";
export type PokerScreen = "menu" | "playing" | "settings";

export type PokerStreet = "preflop" | "flop" | "turn" | "river";

export type PokerAction =
  | { type: "fold" }
  | { type: "check" }
  | { type: "call" }
  /** `to` é o total da aposta do jogador na rodada, não o quanto ele acrescenta. */
  | { type: "raise"; to: number };

export type PokerMove = "smallBlind" | "bigBlind" | "fold" | "check" | "call" | "bet" | "raise" | "allIn";

export type PokerPlayer = {
  stack: number;
  /** Fichas do início da mão, para ordenar quem sai junto. */
  startStack: number;
  /** Apostado nesta rodada. */
  bet: number;
  /** Apostado na mão inteira. */
  total: number;
  hole: PokerCard[];
  folded: boolean;
  /** Eliminado da partida. */
  out: boolean;
  /** Valor da aposta da mesa quando ele agiu pela última vez na rodada; null se ainda não agiu. */
  actedAt: number | null;
  raises: number;
  lastMove: PokerMove | null;
};

export type PokerPot = { amount: number; winners: number[]; eligible: number[] };

export type PokerResult = {
  showdown: boolean;
  pots: PokerPot[];
  /** Quanto cada lugar recebeu. */
  won: number[];
  busted: number[];
};

/**
 * - betting: alguém precisa agir (`turn`);
 * - deal: rodada fechada, falta abrir a próxima carta ou mostrar as mãos;
 * - handOver: mão encerrada;
 * - over: partida encerrada.
 */
export type PokerPhase = "betting" | "deal" | "handOver" | "over";

export type PokerState = {
  players: PokerPlayer[];
  difficulty: PokerDifficulty;
  blindPace: PokerBlindPace;
  button: number;
  turn: number | null;
  street: PokerStreet;
  phase: PokerPhase;
  board: PokerCard[];
  deck: PokerCard[];
  bigBlind: number;
  smallBlind: number;
  currentBet: number;
  minRaise: number;
  hand: number;
  result: PokerResult | null;
  /** Colocação da pessoa quando a partida acaba. */
  place: number | null;
};

export type PokerSettings = {
  opponents: number;
  difficulty: PokerDifficulty;
  blindPace: PokerBlindPace;
  speed: PokerSpeed;
  showHandName: boolean;
  soundEnabled: boolean;
};

export type PokerRecord = {
  wins: number;
  losses: number;
  streak: number;
  bestStreak: number;
  biggestPot: number;
};
