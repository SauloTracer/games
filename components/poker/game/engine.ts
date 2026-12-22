import { scoreHand } from "@/components/poker/game/hands";
import type {
  PokerAction,
  PokerBlindPace,
  PokerCard,
  PokerDifficulty,
  PokerPlayer,
  PokerPot,
  PokerState,
  PokerStreet,
} from "@/components/poker/game/types";

/** A pessoa ocupa sempre o lugar 0; os outros seguem em sentido horário. */
export const HUMAN = 0;
export const START_STACK = 1000;
/** Menor ficha da mesa: todo valor é múltiplo dela. */
export const CHIP = 5;
export const MIN_OPPONENTS = 1;
export const MAX_OPPONENTS = 5;

/** Valores do small blind em cada nível; o big blind é o dobro. */
const BLIND_LEVELS = [10, 15, 25, 50, 75, 100, 150, 200, 300, 500, 750, 1000];
const HANDS_PER_LEVEL: Record<PokerBlindPace, number> = { fast: 5, normal: 10, fixed: Infinity };

export type Rng = () => number;

export function createDeck(): PokerCard[] {
  const deck: PokerCard[] = [];
  for (const suit of ["spades", "hearts", "diamonds", "clubs"] as const) {
    for (let rank = 2; rank <= 14; rank++) deck.push({ rank, suit });
  }
  return deck;
}

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function smallBlindFor(hand: number, pace: PokerBlindPace) {
  const level = Math.floor((hand - 1) / HANDS_PER_LEVEL[pace]);
  return BLIND_LEVELS[Math.min(level, BLIND_LEVELS.length - 1)];
}

/** Mãos que faltam (contando a atual) até os blinds subirem; null se não sobem mais. */
export function handsToNextLevel(state: PokerState) {
  const size = HANDS_PER_LEVEL[state.blindPace];
  if (!Number.isFinite(size) || smallBlindFor(state.hand + size, state.blindPace) === state.smallBlind) return null;
  return size - ((state.hand - 1) % size);
}

export const inHand = (player: PokerPlayer) => !player.out && !player.folded;
export const isAllIn = (player: PokerPlayer) => inHand(player) && player.stack === 0;
const canAct = (player: PokerPlayer) => inHand(player) && player.stack > 0;

export const potTotal = (state: PokerState) => state.players.reduce((sum, player) => sum + player.total, 0);

/** Próximo lugar em sentido horário que atende à condição, começando depois de `from`. */
function nextSeat(players: PokerPlayer[], from: number, test: (player: PokerPlayer, seat: number) => boolean) {
  for (let step = 1; step <= players.length; step++) {
    const seat = (from + step) % players.length;
    if (test(players[seat], seat)) return seat;
  }
  return null;
}

/**
 * Valor que o jogador precisa igualar. Se todos os outros já estão all-in, basta cobrir a maior
 * aposta deles, que pode ser menor que o big blind.
 */
function callLevel(state: PokerState, seat: number) {
  const others = state.players.filter((player, index) => index !== seat && inHand(player));
  return others.some(canAct) ? state.currentBet : Math.max(0, ...others.map((player) => player.bet));
}

function needsAction(state: PokerState, seat: number) {
  const player = state.players[seat];
  if (!canAct(player)) return false;
  if (player.bet < callLevel(state, seat)) return true;
  return player.actedAt === null && state.players.some((other, index) => index !== seat && canAct(other));
}

export type PokerOptions = {
  toCall: number;
  canRaise: boolean;
  /** Limites do total da aposta na rodada. */
  minTo: number;
  maxTo: number;
};

export function optionsFor(state: PokerState, seat: number): PokerOptions {
  const player = state.players[seat];
  const toCall = Math.min(player.stack, Math.max(0, callLevel(state, seat) - player.bet));
  const maxTo = player.bet + player.stack;
  // Um all-in menor que o aumento mínimo não reabre as apostas para quem já agiu.
  const reopened = player.actedAt === null || state.currentBet - player.actedAt >= state.minRaise;
  const someoneCanAnswer = state.players.some((other, index) => index !== seat && canAct(other));
  return {
    toCall,
    canRaise: reopened && someoneCanAnswer && maxTo > state.currentBet,
    minTo: Math.min(maxTo, state.currentBet + state.minRaise),
    maxTo,
  };
}

export function createMatch(
  opponents: number,
  difficulty: PokerDifficulty,
  blindPace: PokerBlindPace,
  rng: Rng = Math.random,
): PokerState {
  const count = Math.min(MAX_OPPONENTS, Math.max(MIN_OPPONENTS, opponents)) + 1;
  const players: PokerPlayer[] = Array.from({ length: count }, () => ({
    stack: START_STACK,
    startStack: START_STACK,
    bet: 0,
    total: 0,
    hole: [],
    folded: false,
    out: false,
    actedAt: null,
    raises: 0,
    lastMove: null,
  }));
  const state: PokerState = {
    players,
    difficulty,
    blindPace,
    button: Math.floor(rng() * count),
    turn: null,
    street: "preflop",
    phase: "handOver",
    board: [],
    deck: [],
    bigBlind: 0,
    smallBlind: 0,
    currentBet: 0,
    minRaise: 0,
    hand: 0,
    result: null,
    place: null,
  };
  return startHand(state, rng);
}

/** Distribui a próxima mão: passa o botão, cobra os blinds e dá duas cartas a cada um. */
export function startHand(state: PokerState, rng: Rng = Math.random): PokerState {
  if (state.phase !== "handOver") return state;
  const hand = state.hand + 1;
  const smallBlind = smallBlindFor(hand, state.blindPace);
  const bigBlind = smallBlind * 2;
  const deck = shuffle(createDeck(), rng);
  const players = state.players.map((player) => ({
    ...player,
    startStack: player.stack,
    bet: 0,
    total: 0,
    hole: player.out ? [] : [deck.pop()!, deck.pop()!],
    folded: false,
    actedAt: null,
    raises: 0,
    lastMove: null,
  })) as PokerPlayer[];

  const alive = (player: PokerPlayer) => !player.out;
  const button = nextSeat(players, state.button, alive)!;
  // A dois, quem está no botão paga o small blind e fala primeiro antes do flop.
  const headsUp = players.filter(alive).length === 2;
  const smallSeat = headsUp ? button : nextSeat(players, button, alive)!;
  const bigSeat = nextSeat(players, smallSeat, alive)!;
  pay(players[smallSeat], smallBlind);
  players[smallSeat].lastMove = "smallBlind";
  pay(players[bigSeat], bigBlind);
  players[bigSeat].lastMove = "bigBlind";

  return settle(
    {
      ...state,
      players,
      button,
      street: "preflop",
      phase: "betting",
      board: [],
      deck,
      smallBlind,
      bigBlind,
      currentBet: bigBlind,
      minRaise: bigBlind,
      hand,
      result: null,
    },
    bigSeat,
  );
}

function pay(player: PokerPlayer, amount: number) {
  const paid = Math.min(player.stack, amount);
  player.stack -= paid;
  player.bet += paid;
  player.total += paid;
}

/** Aplica a ação de quem está na vez. Valores fora dos limites são ajustados para o mais próximo. */
export function act(state: PokerState, action: PokerAction): PokerState {
  if (state.phase !== "betting" || state.turn === null) return state;
  const seat = state.turn;
  const options = optionsFor(state, seat);
  const players = state.players.map((player) => ({ ...player }));
  const player = players[seat];
  let { currentBet, minRaise } = state;

  if (action.type === "fold") {
    player.folded = true;
    player.lastMove = "fold";
  } else if (action.type === "raise" && options.canRaise) {
    const to = Math.min(options.maxTo, Math.max(options.minTo, Math.round(action.to / CHIP) * CHIP));
    const opening = currentBet === 0;
    pay(player, to - player.bet);
    minRaise = Math.max(minRaise, to - currentBet);
    currentBet = to;
    player.raises += 1;
    player.lastMove = player.stack === 0 ? "allIn" : opening ? "bet" : "raise";
  } else {
    pay(player, options.toCall);
    player.lastMove = options.toCall === 0 ? "check" : player.stack === 0 ? "allIn" : "call";
  }
  player.actedAt = currentBet;
  return settle({ ...state, players, currentBet, minRaise }, seat);
}

/** Depois de uma ação: passa a vez, fecha a rodada ou entrega o pote a quem sobrou. */
function settle(state: PokerState, lastSeat: number): PokerState {
  const live = state.players.flatMap((player, seat) => (inHand(player) ? [seat] : []));
  if (live.length === 1) return finishHand(refundUncalled(state), false);
  const turn = nextSeat(state.players, lastSeat, (_, seat) => needsAction(state, seat));
  if (turn !== null) return { ...state, phase: "betting", turn };
  return { ...refundUncalled(state), phase: "deal", turn: null };
}

/** Devolve a parte da maior aposta que ninguém igualou. */
function refundUncalled(state: PokerState): PokerState {
  const totals = state.players.map((player) => player.total);
  const highest = Math.max(...totals);
  const seat = totals.indexOf(highest);
  const second = Math.max(...totals.filter((_, index) => index !== seat));
  const extra = highest - second;
  if (extra <= 0) return state;
  return {
    ...state,
    players: state.players.map((player, index) =>
      index === seat
        ? { ...player, stack: player.stack + extra, total: player.total - extra, bet: Math.max(0, player.bet - extra) }
        : player,
    ),
  };
}

const NEXT_STREET: Record<PokerStreet, PokerStreet | null> = { preflop: "flop", flop: "turn", turn: "river", river: null };

/** Com a rodada fechada, abre a próxima rua ou vai para a comparação das mãos. */
export function dealNext(state: PokerState): PokerState {
  if (state.phase !== "deal") return state;
  const street = NEXT_STREET[state.street];
  if (!street) return finishHand(state, true);
  const deck = [...state.deck];
  deck.pop(); // carta queimada
  const board = [...state.board];
  for (let i = 0; i < (street === "flop" ? 3 : 1); i++) board.push(deck.pop()!);
  const next: PokerState = {
    ...state,
    street,
    deck,
    board,
    currentBet: 0,
    minRaise: state.bigBlind,
    players: state.players.map((player) => ({
      ...player,
      bet: 0,
      actedAt: null,
      lastMove: player.lastMove === "fold" || isAllIn(player) ? player.lastMove : null,
    })),
  };
  return settle(next, state.button);
}

/** Pote principal e paralelos: cada nível só pode ser ganho por quem o cobriu inteiro. */
export function buildPots(players: PokerPlayer[]): Omit<PokerPot, "winners">[] {
  const live = players.flatMap((player, seat) => (inHand(player) ? [seat] : []));
  const levels = [...new Set(live.map((seat) => players[seat].total))].filter((level) => level > 0).sort((a, b) => a - b);
  const pots: Omit<PokerPot, "winners">[] = [];
  let previous = 0;
  levels.forEach((level, index) => {
    // O último nível leva também o que tiver sobrado de quem desistiu.
    const cap = index === levels.length - 1 ? Infinity : level;
    const amount = players.reduce((sum, player) => sum + Math.max(0, Math.min(player.total, cap) - previous), 0);
    pots.push({ amount, eligible: live.filter((seat) => players[seat].total >= level) });
    previous = level;
  });
  return pots;
}

function finishHand(state: PokerState, showdown: boolean): PokerState {
  const count = state.players.length;
  const scores = state.players.map((player) =>
    showdown && inHand(player) ? scoreHand([...player.hole, ...state.board]) : 0,
  );
  const won = new Array<number>(count).fill(0);
  const pots = buildPots(state.players).map((pot): PokerPot => {
    const best = Math.max(...pot.eligible.map((seat) => scores[seat]));
    // A ficha que não divide vai para o primeiro vencedor à esquerda do botão.
    const order = (seat: number) => (seat - state.button - 1 + count) % count;
    const winners = pot.eligible.filter((seat) => scores[seat] === best).sort((a, b) => order(a) - order(b));
    const units = pot.amount / CHIP;
    winners.forEach((seat, index) => {
      won[seat] += (Math.floor(units / winners.length) + (index < units % winners.length ? 1 : 0)) * CHIP;
    });
    return { ...pot, winners };
  });

  const players = state.players.map((player, seat) => {
    const stack = player.stack + won[seat];
    return { ...player, stack, out: player.out || stack === 0 };
  });
  const busted = players.flatMap((player, seat) => (player.out && !state.players[seat].out ? [seat] : []));
  const remaining = players.filter((player) => !player.out).length;
  const humanOut = players[HUMAN].out;
  const over = humanOut || remaining === 1;
  // Quem sai na mesma mão se ordena pelas fichas que tinha no começo dela.
  const aheadOfHuman = busted.filter((seat) => players[seat].startStack > players[HUMAN].startStack).length;

  return {
    ...state,
    players,
    turn: null,
    phase: over ? "over" : "handOver",
    result: { showdown, pots, won, busted },
    place: over ? (humanOut ? remaining + aheadOfHuman + 1 : 1) : null,
  };
}

/** As cartas ficam abertas na comparação e quando não há mais apostas possíveis. */
export function handsRevealed(state: PokerState) {
  if (state.result) return state.result.showdown;
  return state.phase === "deal" && state.players.filter(canAct).length <= 1;
}

/** Quem já participou da mão até o fim (inclui quem acabou de ser eliminado). */
export const showsCards = (state: PokerState, seat: number) =>
  handsRevealed(state) && state.players[seat].hole.length === 2 && !state.players[seat].folded;

/** Confere uma partida salva antes de retomá-la. */
export function isValidState(value: unknown): value is PokerState {
  const state = value as PokerState | null;
  if (!state || typeof state !== "object" || !Array.isArray(state.players) || !Array.isArray(state.board) || !Array.isArray(state.deck)) {
    return false;
  }
  const count = state.players.length;
  const chips = state.players.reduce((sum, player) => sum + player.stack + (state.result ? 0 : player.total), 0);
  return (
    count >= MIN_OPPONENTS + 1 &&
    count <= MAX_OPPONENTS + 1 &&
    chips === count * START_STACK &&
    ["betting", "deal", "handOver"].includes(state.phase) &&
    ["easy", "medium", "hard"].includes(state.difficulty) &&
    state.blindPace in HANDS_PER_LEVEL &&
    state.street in NEXT_STREET &&
    state.players.every((player) => Array.isArray(player.hole)) &&
    (state.phase !== "handOver" || Boolean(state.result)) &&
    (state.phase !== "betting" || (state.turn !== null && Boolean(state.players[state.turn])))
  );
}
