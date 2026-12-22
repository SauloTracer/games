import type {
  BlackjackAction,
  BlackjackHand,
  BlackjackOutcome,
  BlackjackRules,
  BlackjackState,
  Card,
} from "@/components/blackjack/game/types";
import type { Suit } from "@/components/solitaire/game/types";

export const START_CHIPS = 1000;
/** Todas as apostas são múltiplas da mínima, então 3:2, seguro e desistência dão valores inteiros. */
export const MIN_BET = 10;
export const MAX_BET = 1000;
export const MAX_HANDS = 4;
export const CHIP_VALUES = [10, 50, 100, 500];

const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];

export function createShoe(decks: number, random: () => number = Math.random): Card[] {
  const shoe: Card[] = [];
  for (let deck = 0; deck < decks; deck++) {
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        shoe.push({ id: `${suit}-${rank}-${deck}`, suit, rank, faceUp: true });
      }
    }
  }
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
  return shoe;
}

export const cardValue = (card: Card) => (card.rank === 1 ? 11 : Math.min(card.rank, 10));

/** Melhor total da mão; `soft` diz se algum Ás ainda vale 11. */
export function handTotal(cards: Card[]) {
  let total = cards.reduce((sum, card) => sum + cardValue(card), 0);
  let aces = cards.filter((card) => card.rank === 1).length;
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

export const isNatural = (hand: BlackjackHand) => !hand.split && hand.cards.length === 2 && handTotal(hand.cards).total === 21;
const dealerNatural = (state: BlackjackState) => state.dealer.length === 2 && handTotal(state.dealer).total === 21;
const isBust = (hand: BlackjackHand) => handTotal(hand.cards).total > 21;

export function createGame(rules: BlackjackRules, chips = START_CHIPS, bet = 50): BlackjackState {
  return {
    rules,
    phase: "bet",
    shoe: createShoe(rules.decks),
    chips,
    bet: clampBet(bet, chips),
    hands: [],
    active: 0,
    dealer: [],
    insurance: 0,
    net: 0,
    shuffled: false,
  };
}

export function clampBet(bet: number, chips: number) {
  const top = Math.min(MAX_BET, Math.floor(chips / MIN_BET) * MIN_BET);
  return Math.max(0, Math.min(bet, top));
}

export const canBet = (state: BlackjackState) => state.phase === "bet" || state.phase === "over";
export const isBroke = (state: BlackjackState) => canBet(state) && state.chips < MIN_BET;
export const canDeal = (state: BlackjackState) => canBet(state) && state.bet >= MIN_BET && state.bet <= state.chips;

export function setBet(state: BlackjackState, bet: number): BlackjackState {
  return canBet(state) ? { ...state, bet: clampBet(bet, state.chips) } : state;
}

export function refill(state: BlackjackState): BlackjackState {
  return isBroke(state) ? { ...createGame(state.rules), shoe: state.shoe } : state;
}

/** Tira `count` cartas do sapato. Se ele acabar no meio da rodada, volta com as que não estão na mesa. */
function draw(state: BlackjackState, count: number): { cards: Card[]; shoe: Card[] } {
  let shoe = [...state.shoe];
  if (shoe.length < count) {
    const table = new Set([...state.dealer, ...state.hands.flatMap((hand) => hand.cards), ...shoe].map((card) => card.id));
    shoe = [...createShoe(state.rules.decks).filter((card) => !table.has(card.id)), ...shoe];
  }
  return { cards: shoe.splice(-count).reverse(), shoe };
}

const newHand = (cards: Card[], bet: number, split = false): BlackjackHand => ({
  cards,
  bet,
  done: false,
  doubled: false,
  surrendered: false,
  split,
  outcome: null,
});

/** Reembaralha com 1/4 do sapato restante (metade, com um baralho só). */
const cutCard = (decks: number) => (decks === 1 ? 26 : decks * 13);

export function deal(state: BlackjackState, rules: BlackjackRules = state.rules): BlackjackState {
  if (!canDeal(state)) return state;
  const shuffled = rules.decks !== state.rules.decks || state.shoe.length < cutCard(rules.decks);
  const base: BlackjackState = {
    ...state,
    rules,
    shoe: shuffled ? createShoe(rules.decks) : state.shoe,
    hands: [],
    dealer: [],
    active: 0,
    insurance: 0,
    net: 0,
    shuffled,
  };
  const { cards, shoe } = draw(base, 4);
  const next: BlackjackState = {
    ...base,
    shoe,
    chips: state.chips - state.bet,
    hands: [newHand([cards[0], cards[2]], state.bet)],
    dealer: [cards[1], cards[3]],
  };
  if (cards[1].rank === 1 && next.chips >= state.bet / 2) {
    return { ...next, phase: "insurance" };
  }
  return afterPeek(next);
}

/** O crupiê confere a carta fechada: com blackjack de um dos lados, a rodada já se decide. */
function afterPeek(state: BlackjackState): BlackjackState {
  const decided = dealerNatural(state) || isNatural(state.hands[0]);
  return { ...state, phase: decided ? "dealer" : "player" };
}

export function answerInsurance(state: BlackjackState, accept: boolean): BlackjackState {
  if (state.phase !== "insurance") return state;
  const cost = accept ? state.hands[0].bet / 2 : 0;
  return afterPeek({ ...state, insurance: cost, chips: state.chips - cost });
}

export function legalActions(state: BlackjackState): BlackjackAction[] {
  if (state.phase !== "player") return [];
  const hand = state.hands[state.active];
  const actions: BlackjackAction[] = ["hit", "stand"];
  if (hand.cards.length !== 2) return actions;
  const affordable = state.chips >= hand.bet;
  if (affordable) actions.push("double");
  if (affordable && state.hands.length < MAX_HANDS && cardValue(hand.cards[0]) === cardValue(hand.cards[1])) actions.push("split");
  if (!hand.split) actions.push("surrender");
  return actions;
}

export function act(state: BlackjackState, action: BlackjackAction): BlackjackState {
  if (!legalActions(state).includes(action)) return state;
  const hand = state.hands[state.active];
  const replace = (...hands: BlackjackHand[]) => state.hands.flatMap((old, index) => (index === state.active ? hands : [old]));

  if (action === "stand") return advance({ ...state, hands: replace({ ...hand, done: true }) });
  if (action === "surrender") return advance({ ...state, hands: replace({ ...hand, done: true, surrendered: true }) });

  if (action === "split") {
    const { cards, shoe } = draw(state, 2);
    // Ases divididos recebem uma carta cada e param.
    const aces = hand.cards[0].rank === 1;
    const hands = hand.cards.map((card, index) => {
      const next = newHand([card, cards[index]], hand.bet, true);
      return { ...next, done: aces || handTotal(next.cards).total === 21 };
    });
    return advance({ ...state, shoe, chips: state.chips - hand.bet, hands: replace(...hands) });
  }

  const { cards, shoe } = draw(state, 1);
  const next = { ...hand, cards: [...hand.cards, cards[0]] };
  if (action === "double") {
    return advance({
      ...state,
      shoe,
      chips: state.chips - hand.bet,
      hands: replace({ ...next, bet: hand.bet * 2, doubled: true, done: true }),
    });
  }
  return advance({ ...state, shoe, hands: replace({ ...next, done: handTotal(next.cards).total >= 21 }) });
}

/** Passa para a próxima mão aberta ou, se não houver, para o crupiê. */
function advance(state: BlackjackState): BlackjackState {
  const active = state.hands.findIndex((hand) => !hand.done);
  return active < 0 ? { ...state, phase: "dealer" } : { ...state, active };
}

function dealerMustDraw(state: BlackjackState) {
  // Sem nenhuma mão em disputa, o crupiê só mostra a carta fechada.
  if (state.hands.every((hand) => hand.surrendered || isBust(hand) || isNatural(hand))) return false;
  const { total, soft } = handTotal(state.dealer);
  return total < 17 || (total === 17 && soft && state.rules.hitSoft17);
}

/** Um passo do crupiê: compra uma carta ou, quando para, paga a rodada. */
export function dealerStep(state: BlackjackState): BlackjackState {
  if (state.phase !== "dealer") return state;
  if (dealerMustDraw(state)) {
    const { cards, shoe } = draw(state, 1);
    return { ...state, shoe, dealer: [...state.dealer, cards[0]] };
  }
  return settle(state);
}

function outcomeOf(hand: BlackjackHand, state: BlackjackState): BlackjackOutcome {
  if (hand.surrendered) return "surrender";
  if (isBust(hand)) return "bust";
  const natural = isNatural(hand);
  if (dealerNatural(state)) return natural ? "push" : "lose";
  if (natural) return "blackjack";
  const mine = handTotal(hand.cards).total;
  const dealer = handTotal(state.dealer).total;
  if (dealer > 21 || mine > dealer) return "win";
  return mine === dealer ? "push" : "lose";
}

/** Quanto volta para a pessoa, por ficha apostada (já contando a própria aposta). */
const RETURN: Record<BlackjackOutcome, number> = { blackjack: 2.5, win: 2, push: 1, surrender: 0.5, lose: 0, bust: 0 };

function settle(state: BlackjackState): BlackjackState {
  const hands = state.hands.map((hand) => ({ ...hand, outcome: outcomeOf(hand, state) }));
  const paid = state.insurance + hands.reduce((sum, hand) => sum + hand.bet, 0);
  const back =
    hands.reduce((sum, hand) => sum + hand.bet * RETURN[hand.outcome], 0) + (dealerNatural(state) ? state.insurance * 3 : 0);
  const chips = state.chips + back;
  return { ...state, phase: "over", hands, chips, net: back - paid, bet: clampBet(state.bet, chips) };
}

/** Confere uma partida lida do navegador antes de continuar nela. */
export function isValidState(value: unknown): value is BlackjackState {
  const state = value as BlackjackState | null;
  const cards = (list: unknown) =>
    Array.isArray(list) && list.every((card) => card && SUITS.includes(card.suit) && card.rank >= 1 && card.rank <= 13);
  const amount = (number: unknown) => typeof number === "number" && Number.isFinite(number) && number >= 0;
  return (
    typeof state === "object" &&
    state !== null &&
    ["bet", "insurance", "player", "dealer", "over"].includes(state.phase) &&
    [1, 2, 6].includes(state.rules?.decks) &&
    amount(state.chips) &&
    amount(state.bet) &&
    amount(state.insurance) &&
    typeof state.net === "number" &&
    cards(state.shoe) &&
    cards(state.dealer) &&
    Array.isArray(state.hands) &&
    state.hands.every((hand) => cards(hand?.cards) && amount(hand.bet)) &&
    (state.phase === "bet" || (state.hands.length > 0 && state.dealer.length >= 2)) &&
    (state.phase !== "player" || state.hands[state.active] !== undefined)
  );
}
