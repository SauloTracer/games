import type { Card } from "@/components/solitaire/game/types";

export type { Card };

export type BlackjackDecks = 1 | 2 | 6;

export type BlackjackRules = {
  decks: BlackjackDecks;
  /** O crupiê pede mais uma carta com 17 "mole" (Ás valendo 11). */
  hitSoft17: boolean;
};

export type BlackjackAction = "hit" | "stand" | "double" | "split" | "surrender";

export type BlackjackOutcome = "blackjack" | "win" | "push" | "lose" | "bust" | "surrender";

export type BlackjackHand = {
  cards: Card[];
  bet: number;
  /** Não aceita mais jogadas: parou, estourou, dobrou, desistiu ou chegou a 21. */
  done: boolean;
  doubled: boolean;
  surrendered: boolean;
  /** Veio de uma divisão: 21 em duas cartas não conta como blackjack. */
  split: boolean;
  outcome: BlackjackOutcome | null;
};

/**
 * bet: escolhendo a aposta · insurance: decidindo o seguro · player: vez da pessoa ·
 * dealer: vez do crupiê · over: rodada paga (a próxima aposta já pode ser escolhida).
 */
export type BlackjackPhase = "bet" | "insurance" | "player" | "dealer" | "over";

export type BlackjackState = {
  rules: BlackjackRules;
  phase: BlackjackPhase;
  shoe: Card[];
  /** Fichas livres, já sem o que está apostado na mesa. */
  chips: number;
  /** Aposta da próxima rodada (na mesa, cada mão guarda a sua). */
  bet: number;
  hands: BlackjackHand[];
  active: number;
  dealer: Card[];
  /** Valor pago pelo seguro nesta rodada (0 = sem seguro). */
  insurance: number;
  /** Ganho (ou perda) da rodada terminada. */
  net: number;
  shuffled: boolean;
};

export type BlackjackSpeed = "normal" | "fast";

export type BlackjackSettings = {
  rules: BlackjackRules;
  speed: BlackjackSpeed;
  soundEnabled: boolean;
};

export type BlackjackScreen = "menu" | "settings" | "playing";

export type BlackjackRecord = {
  rounds: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  streak: number;
  bestStreak: number;
  bestChips: number;
};
