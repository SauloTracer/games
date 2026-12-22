import { CHIP, createDeck, inHand, optionsFor, potTotal, type Rng } from "@/components/poker/game/engine";
import { sameCard, scoreHand } from "@/components/poker/game/hands";
import type { PokerAction, PokerCard, PokerDifficulty, PokerState } from "@/components/poker/game/types";

/**
 * O computador decide só com o que um jogador veria: as próprias cartas, a mesa e as apostas.
 * Antes do flop usa a posição da mão entre todas as iniciais; depois, estima a chance de
 * vencer simulando o resto da mão com cartas sorteadas para os outros.
 */
type Profile = {
  samples: number;
  /** Erro de leitura da própria mão. */
  noise: number;
  /** Leva em conta que quem aumenta costuma ter cartas boas. */
  readsRanges: boolean;
  bluff: number;
  /** Chance de apostar quando a mão pede aposta. */
  aggression: number;
  /** Folga ao pagar: negativo paga mais do que deveria. */
  callMargin: number;
  /** Multiplica as mãos iniciais jogadas. */
  looseness: number;
};

const PROFILES: Record<PokerDifficulty, Profile> = {
  easy: { samples: 100, noise: 0.16, readsRanges: false, bluff: 0.03, aggression: 0.35, callMargin: -0.12, looseness: 1.9 },
  medium: { samples: 200, noise: 0.08, readsRanges: false, bluff: 0.06, aggression: 0.65, callMargin: 0, looseness: 1.2 },
  hard: { samples: 400, noise: 0.015, readsRanges: true, bluff: 0.12, aggression: 0.88, callMargin: 0.02, looseness: 1 },
};

/** Fórmula de Chen: nota rápida para duas cartas iniciais. */
function chenScore(a: PokerCard, b: PokerCard) {
  const high = Math.max(a.rank, b.rank);
  const low = Math.min(a.rank, b.rank);
  const value = high === 14 ? 10 : high === 13 ? 8 : high === 12 ? 7 : high === 11 ? 6 : high / 2;
  if (high === low) return Math.max(5, value * 2) + high / 100;
  const gap = high - low - 1;
  const penalty = gap >= 4 ? 5 : gap === 3 ? 4 : gap;
  const straightBonus = gap <= 1 && high < 12 ? 1 : 0;
  return value + (a.suit === b.suit ? 2 : 0) - penalty + straightBonus + low / 100;
}

let sortedScores: number[] | null = null;

/** Fração das mãos iniciais melhores que esta: 0 é um par de ases, perto de 1 é a pior. */
export function handPercentile([a, b]: PokerCard[]) {
  if (!sortedScores) {
    const deck = createDeck();
    sortedScores = deck.flatMap((first, i) => deck.slice(i + 1).map((second) => chenScore(first, second))).sort((x, y) => y - x);
  }
  const score = chenScore(a, b);
  let low = 0;
  let high = sortedScores.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sortedScores[middle] > score) low = middle + 1;
    else high = middle;
  }
  return low / sortedScores.length;
}

/** Parte do pote que a mão ganha em média contra os adversários ainda na mão. */
export function estimateEquity(hole: PokerCard[], board: PokerCard[], ranges: number[], samples: number, rng: Rng) {
  const known = [...hole, ...board];
  const deck = createDeck().filter((card) => !known.some((other) => sameCard(card, other)));
  let total = 0;
  for (let sample = 0; sample < samples; sample++) {
    // Embaralha só o começo do baralho, conforme as cartas são usadas.
    let used = 0;
    const draw = () => {
      const pick = used + Math.floor(rng() * (deck.length - used));
      [deck[used], deck[pick]] = [deck[pick], deck[used]];
      return deck[used++];
    };
    const hands = ranges.map((range) => {
      let cards = [draw(), draw()];
      for (let tries = 0; tries < 12 && range < 1 && handPercentile(cards) > range; tries++) {
        used -= 2;
        cards = [draw(), draw()];
      }
      return cards;
    });
    const full = [...board];
    while (full.length < 5) full.push(draw());
    const mine = scoreHand([...hole, ...full]);
    let ties = 1;
    for (const hand of hands) {
      const other = scoreHand([...hand, ...full]);
      if (other > mine) {
        ties = 0;
        break;
      }
      if (other === mine) ties += 1;
    }
    if (ties) total += 1 / ties;
  }
  return total / samples;
}

/** Mãos com que vale abrir, pela quantidade de adversários que ainda falam depois. */
const OPEN_RANGE = [0.85, 0.7, 0.45, 0.34, 0.26, 0.2];

export function chooseCpuAction(state: PokerState, rng: Rng = Math.random): PokerAction {
  const seat = state.turn!;
  const me = state.players[seat];
  const profile = PROFILES[state.difficulty];
  const { toCall, canRaise, minTo, maxTo } = optionsFor(state, seat);
  const rivals = state.players.filter((player, index) => index !== seat && inHand(player));
  const pot = potTotal(state);
  const odds = toCall / (pot + toCall);
  const wobble = () => (rng() * 2 - 1) * profile.noise;

  const passive = (): PokerAction => (toCall === 0 ? { type: "check" } : { type: "fold" });
  const pay: PokerAction = toCall === 0 ? { type: "check" } : { type: "call" };
  const raiseTo = (to: number): PokerAction => {
    if (!canRaise) return pay;
    const target = Math.max(minTo, Math.round(to / (2 * CHIP)) * 2 * CHIP);
    // Se a aposta já compromete quase tudo, vai all-in de uma vez.
    return { type: "raise", to: target - me.bet > me.stack * 0.6 ? maxTo : target };
  };
  const equity = () =>
    estimateEquity(
      me.hole,
      state.board,
      rivals.map((rival) => (!profile.readsRanges ? 1 : rival.raises > 1 ? 0.14 : rival.raises === 1 ? 0.32 : 0.7)),
      profile.samples,
      rng,
    ) + wobble();

  if (state.street === "preflop") {
    const rank = handPercentile(me.hole) + wobble();
    const raises = state.players.reduce((sum, player) => sum + player.raises, 0);
    const headsUp = rivals.length === 1;
    const depth = (me.stack + me.bet) / state.bigBlind;

    if (raises === 0) {
      const behind = rivals.filter((rival) => rival.actedAt === null).length;
      const open = OPEN_RANGE[behind] * profile.looseness;
      const limpers = rivals.length - behind;
      if (depth <= 9 && state.difficulty !== "easy") {
        if (rank < open * 0.75) return raiseTo(maxTo);
        return passive();
      }
      if (rank < open * (limpers ? 0.6 : 1) && rng() < profile.aggression) return raiseTo(state.bigBlind * (2.5 + limpers));
      if (rank < open || (toCall <= state.smallBlind && rank < open + 0.25)) return pay;
      return passive();
    }

    const value = (headsUp ? 0.14 : 0.06) / raises;
    if (rank < value && rng() < profile.aggression) return raiseTo(state.currentBet * 3);
    const widest = ((headsUp ? 0.55 : 0.28) * profile.looseness) / Math.sqrt(raises);
    const reach = rank < widest || toCall <= state.bigBlind / 2;
    // Contra uma aposta grande a mão precisa se pagar até o fim; barata, pode ver o flop.
    const margin = profile.callMargin + (toCall > me.stack * 0.35 ? 0.03 : 0.05);
    return reach && equity() > odds + margin ? pay : passive();
  }

  const chance = equity();
  // 1 é uma mão média para o número de adversários.
  const strength = chance * (rivals.length + 1);
  const streetRaises = state.players.filter((player) => player.lastMove === "raise" || player.lastMove === "bet" || player.lastMove === "allIn").length;
  const size = (fraction: number) => state.currentBet + (pot + toCall) * fraction;

  if (toCall === 0) {
    if ((chance > 0.6 || strength > 1.45) && rng() < profile.aggression) return raiseTo(size(chance > 0.8 ? 0.75 : 0.55));
    if (rng() < (profile.bluff * 2) / rivals.length) return raiseTo(size(0.5));
    return pay;
  }

  const raiseBar = 0.72 + 0.07 * Math.max(0, streetRaises - 1);
  if (chance > raiseBar && rng() < profile.aggression) return raiseTo(size(0.8));
  // Blefe só com alguma chance de melhorar e sem arriscar tudo.
  if (state.street !== "river" && rivals.length === 1 && chance > 0.3 && toCall < me.stack * 0.2 && rng() < profile.bluff) {
    return raiseTo(size(0.7));
  }
  return chance > odds + profile.callMargin ? pay : passive();
}
