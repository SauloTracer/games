import type { PokerCard } from "@/components/poker/game/types";

export const HAND_CATEGORIES = [
  "highCard",
  "pair",
  "twoPair",
  "trips",
  "straight",
  "flush",
  "fullHouse",
  "quads",
  "straightFlush",
  "royalFlush",
] as const;
export type HandCategory = (typeof HAND_CATEGORIES)[number];

const BASE = 15;
const SUIT_INDEX = { hearts: 0, diamonds: 1, spades: 2, clubs: 3 } as const;

function pack(category: number, ranks: number[]) {
  let score = category;
  for (let i = 0; i < 5; i++) score = score * BASE + (ranks[i] ?? 0);
  return score;
}

/** Carta mais alta da sequência contida na máscara de valores, ou 0. O ás também vale 1. */
function straightHigh(mask: number) {
  const withLowAce = mask & (1 << 14) ? mask | 2 : mask;
  for (let high = 14; high >= 5; high--) {
    const run = 31 << (high - 4);
    if ((withLowAce & run) === run) return high;
  }
  return 0;
}

function topRanks(mask: number, count: number) {
  const ranks: number[] = [];
  for (let rank = 14; rank >= 2 && ranks.length < count; rank--) {
    if (mask & (1 << rank)) ranks.push(rank);
  }
  return ranks;
}

/** Pontuação da melhor mão de cinco cartas entre as dadas (até sete). Maior vence, igual divide. */
export function scoreHand(cards: PokerCard[]): number {
  const counts = new Array<number>(15).fill(0);
  const suitMask = [0, 0, 0, 0];
  const suitCount = [0, 0, 0, 0];
  let mask = 0;
  for (const card of cards) {
    const suit = SUIT_INDEX[card.suit];
    counts[card.rank] += 1;
    suitCount[suit] += 1;
    suitMask[suit] |= 1 << card.rank;
    mask |= 1 << card.rank;
  }

  const flushSuit = suitCount.findIndex((count) => count >= 5);
  if (flushSuit >= 0) {
    const high = straightHigh(suitMask[flushSuit]);
    if (high) return pack(high === 14 ? 9 : 8, [high]);
  }

  let quads = 0;
  const trips: number[] = [];
  const pairs: number[] = [];
  for (let rank = 14; rank >= 2; rank--) {
    if (counts[rank] === 4) quads = quads || rank;
    else if (counts[rank] === 3) trips.push(rank);
    else if (counts[rank] === 2) pairs.push(rank);
  }
  const without = (...ranks: number[]) => ranks.reduce((rest, rank) => rest & ~(1 << rank), mask);

  if (quads) return pack(7, [quads, ...topRanks(without(quads), 1)]);
  if (trips.length && (trips.length > 1 || pairs.length)) {
    return pack(6, [trips[0], Math.max(trips[1] ?? 0, pairs[0] ?? 0)]);
  }
  if (flushSuit >= 0) return pack(5, topRanks(suitMask[flushSuit], 5));
  const straight = straightHigh(mask);
  if (straight) return pack(4, [straight]);
  if (trips.length) return pack(3, [trips[0], ...topRanks(without(trips[0]), 2)]);
  if (pairs.length > 1) return pack(2, [pairs[0], pairs[1], ...topRanks(without(pairs[0], pairs[1]), 1)]);
  if (pairs.length) return pack(1, [pairs[0], ...topRanks(without(pairs[0]), 3)]);
  return pack(0, topRanks(mask, 5));
}

/** Categoria e valores que dão nome à mão ("Dois pares, K e 9"). */
export function describeScore(score: number): { category: HandCategory; high: number; low: number } {
  const digits: number[] = [];
  let rest = score;
  for (let i = 0; i < 5; i++) {
    digits.unshift(rest % BASE);
    rest = Math.floor(rest / BASE);
  }
  return { category: HAND_CATEGORIES[rest], high: digits[0], low: digits[1] };
}

/** As cartas que formam a melhor mão, para destacar na mesa. */
export function bestFive(cards: PokerCard[]): PokerCard[] {
  if (cards.length <= 5) return cards;
  const target = scoreHand(cards);
  const pick = (start: number, chosen: PokerCard[]): PokerCard[] | null => {
    if (chosen.length === 5) return scoreHand(chosen) === target ? chosen : null;
    for (let i = start; i <= cards.length - (5 - chosen.length); i++) {
      const found = pick(i + 1, [...chosen, cards[i]]);
      if (found) return found;
    }
    return null;
  };
  return pick(0, []) ?? [];
}

export const sameCard = (a: PokerCard, b: PokerCard) => a.rank === b.rank && a.suit === b.suit;
