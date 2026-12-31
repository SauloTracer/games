import type {
  BuracoAction,
  BuracoError,
  BuracoEvent,
  BuracoMode,
  BuracoRules,
  BuracoState,
  BuracoVariant,
  Card,
  Meld,
  MeldUse,
  RoundScore,
  Seat,
  Suit,
  Team,
} from "@/components/buraco/game/types";

export const HAND_SIZE = 11;
export const CANASTA_SIZE = 7;
export const OPENING_MINIMUM = 75;
const JOKER_START = 104;
const DECK_SIZE = 108;

/** Regras iguais nos três tipos prontos. Também completam ajustes e partidas salvos antes de elas existirem. */
export const COMMON_RULES = {
  bothMortos: false,
  mortoPenalty: true,
  mortoBonus: false,
  mortoToStock: true,
  firstRefusal: false,
};

export const VARIANTS: Record<BuracoVariant, Omit<BuracoRules, "target">> = {
  open: { ...COMMON_RULES, pile: "free", pileVisible: true, sets: "none", goOut: "clean", jokers: true, royal: true, vulnerable: true },
  closed: { ...COMMON_RULES, pile: "table", pileVisible: false, sets: "all", goOut: "any", jokers: true, royal: true, vulnerable: true },
  stbl: { ...COMMON_RULES, pile: "table", pileVisible: false, sets: "none", goOut: "clean", jokers: false, royal: true, vulnerable: false },
};

export function variantOf(rules: BuracoRules): BuracoVariant | null {
  const names = Object.keys(VARIANTS) as BuracoVariant[];
  return (
    names.find((name) => {
      const preset = VARIANTS[name];
      return (Object.keys(preset) as (keyof typeof preset)[]).every((key) => preset[key] === rules[key]);
    }) ?? null
  );
}

/* ---------- Cartas ---------- */

export const isJoker = (card: Card) => card >= JOKER_START;
export const suitOf = (card: Card) => (Math.floor(card / 13) % 4) as Suit;
/** 1 = ás, 11 a 13 = valete, dama e rei; 0 = curingão. */
export const rankOf = (card: Card) => (isJoker(card) ? 0 : (card % 13) + 1);
/** Pode valer como curinga: os 2 e os curingões. */
export const isWild = (card: Card) => isJoker(card) || rankOf(card) === 2;

export function cardPoints(card: Card) {
  const rank = rankOf(card);
  if (rank === 0) return 20;
  if (rank === 1) return 15;
  return rank === 2 || rank >= 8 ? 10 : 5;
}

export const sumPoints = (cards: Card[]) => cards.reduce((total, card) => total + cardPoints(card), 0);

export function sortHand(hand: Card[], by: "suit" | "rank") {
  const wild = (card: Card) => (isJoker(card) ? 2 : rankOf(card) === 2 ? 1 : 0);
  // Ordem dos naipes alternando as cores, para as vizinhas não se confundirem.
  return [...hand].sort((a, b) => {
    if (wild(a) !== wild(b)) return wild(a) - wild(b);
    const suit = suitOf(a) - suitOf(b);
    const rank = rankOf(a) - rankOf(b);
    return (by === "suit" ? suit || rank : rank || suit) || a - b;
  });
}

/* ---------- Jogos ---------- */

/**
 * Monta uma sequência com as cartas dadas, em qualquer ordem, ou devolve null.
 * O ás vale antes do 2 ou depois do rei. Só uma carta pode estar no lugar de outra,
 * mas um 2 do próprio naipe entre o ás e o 3 é carta natural.
 */
function arrangeRun(cards: Card[]): Meld | null {
  const wilds = cards.filter(isWild);
  const plain = cards.filter((card) => !isWild(card));
  if (!plain.length || wilds.length > 2 || plain.some((card) => suitOf(card) !== suitOf(plain[0]))) return null;
  const suit = suitOf(plain[0]);
  const aces = plain.filter((card) => rankOf(card) === 1);
  if (aces.length > 2) return null;
  const others = plain.filter((card) => rankOf(card) !== 1);
  const acePlaces = aces.length === 0 ? [[]] : aces.length === 1 ? [[1], [14]] : [[1, 14]];

  // Primeiro tenta sem curinga, para o jogo ficar limpo sempre que der.
  for (const wild of [null, ...wilds]) {
    const naturals = wilds.filter((card) => card !== wild);
    if (naturals.length > 1 || naturals.some((card) => isJoker(card) || suitOf(card) !== suit)) continue;
    for (const places of acePlaces) {
      const slots = new Map<number, Card>();
      const taken = [...others, ...naturals].every((card) => {
        if (slots.has(rankOf(card))) return false;
        slots.set(rankOf(card), card);
        return true;
      });
      if (!taken) return null;
      aces.forEach((card, index) => slots.set(places[index], card));
      let low = Math.min(...slots.keys());
      let high = Math.max(...slots.keys());
      const gaps = high - low + 1 - slots.size;
      if (gaps > (wild === null ? 0 : 1)) continue;
      let wildAt = -1;
      if (wild !== null) {
        if (gaps === 1) {
          wildAt = low;
          while (slots.has(wildAt)) wildAt++;
        } else if (high < 14) wildAt = ++high;
        else if (low > 1) wildAt = --low;
        else continue;
        slots.set(wildAt, wild);
      }
      const ordered: Card[] = [];
      for (let place = low; place <= high; place++) ordered.push(slots.get(place)!);
      return { kind: "run", cards: ordered, wild: wild === null ? -1 : wildAt - low };
    }
  }
  return null;
}

function arrangeSet(cards: Card[], rules: BuracoRules): Meld | null {
  const wilds = cards.filter(isWild);
  const plain = cards.filter((card) => !isWild(card));
  if (rules.sets === "none" || plain.length < 2 || wilds.length > 1) return null;
  const rank = rankOf(plain[0]);
  if (plain.some((card) => rankOf(card) !== rank) || (rules.sets === "aces" && rank !== 1)) return null;
  return { kind: "set", cards: [...plain, ...wilds], wild: wilds.length ? plain.length : -1 };
}

export function arrangeMeld(cards: Card[], rules: BuracoRules, kind?: Meld["kind"]): Meld | null {
  if (cards.length < 3) return null;
  return (kind === "set" ? null : arrangeRun(cards)) ?? (kind === "run" ? null : arrangeSet(cards, rules));
}

export type CanastaKind = "clean" | "dirty" | "real" | "aceToAce";

export function canastaKind(meld: Meld, rules: BuracoRules): CanastaKind | null {
  if (meld.cards.length < CANASTA_SIZE) return null;
  if (meld.wild >= 0) return "dirty";
  if (rules.royal && meld.kind === "run") {
    if (meld.cards.length === 14) return "aceToAce";
    if (meld.cards.length === 13) return "real";
  }
  return "clean";
}

export const CANASTA_POINTS: Record<CanastaKind, number> = { clean: 200, dirty: 100, real: 500, aceToAce: 1000 };

/* ---------- Partida ---------- */

export const teamOf = (seat: Seat) => (seat % 2) as Team;
export const handOf = (state: BuracoState) => state.hands[state.turn];
export const isHumanTurn = (state: BuracoState) => state.turn === 0 && state.phase !== "over";

function shuffledDeck(rules: BuracoRules, random: () => number) {
  const deck = Array.from({ length: rules.jokers ? DECK_SIZE : JOKER_START }, (_, index) => index);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function deal(
  mode: BuracoMode,
  rules: BuracoRules,
  scores: [number, number],
  round: number,
  starter: Seat,
  random: () => number,
): BuracoState {
  const deck = shuffledDeck(rules, random);
  const take = () => deck.splice(0, HAND_SIZE);
  const hands = Array.from({ length: mode === "pairs" ? 4 : 2 }, take);
  const state: BuracoState = {
    mode,
    rules,
    hands,
    mortos: [take(), take()],
    stock: deck,
    pile: [],
    melds: [[], []],
    mortosTaken: [0, 0],
    idleMortos: [],
    scores,
    round,
    starter,
    turn: starter,
    phase: "draw",
    opening: false,
    pileBlocked: false,
    returnBlocked: null,
    refusable: null,
    undo: [],
    fresh: [],
    event: { type: "deal", seat: starter },
    outSeat: null,
  };
  return state;
}

export function createGame(mode: BuracoMode, rules: BuracoRules, random: () => number = Math.random) {
  const seats = mode === "pairs" ? 4 : 2;
  return deal(mode, rules, [0, 0], 1, Math.floor(random() * seats), random);
}

/** Próxima rodada, já com os pontos da anterior somados. */
export function nextRound(state: BuracoState, random: () => number = Math.random) {
  return deal(state.mode, state.rules, totals(state), state.round + 1, (state.starter + 1) % state.hands.length, random);
}

/** A dupla já tem metade dos pontos da partida, então a primeira descida tem mínimo. */
export function isVulnerable(state: BuracoState, team: Team) {
  const { vulnerable, target } = state.rules;
  return vulnerable && target > 0 && state.scores[team] * 2 >= target;
}

export function hasRequiredCanasta(state: BuracoState, team: Team) {
  if (state.rules.goOut === "none") return true;
  return state.melds[team].some(
    (meld) => meld.cards.length >= CANASTA_SIZE && (state.rules.goOut === "any" || meld.wild < 0),
  );
}

const canTakeMorto = (state: BuracoState, team: Team) =>
  state.mortos.length > 0 && (state.rules.bothMortos || state.mortosTaken[team] === 0);

/** A dupla pode ficar sem cartas agora, seja pegando o morto ou encerrando a rodada. */
export const canEmptyHand = (state: BuracoState, team: Team) => canTakeMorto(state, team) || hasRequiredCanasta(state, team);

/** Pontos que ainda faltam para o mínimo da primeira descida (0 quando não há mínimo). */
export function openingMissing(state: BuracoState) {
  if (!state.opening) return 0;
  const laid = state.melds[teamOf(state.turn)].reduce((total, meld) => total + sumPoints(meld.cards), 0);
  return Math.max(0, OPENING_MINIMUM - laid);
}

/** A vez começou a descer, mas ainda não chegou ao mínimo: precisa completar ou desfazer. */
export const openingPending = (state: BuracoState) =>
  openingMissing(state) > 0 && state.melds[teamOf(state.turn)].length > 0;

const without = (cards: Card[], removed: Card[]) => cards.filter((card) => !removed.includes(card));

function withTurn(state: BuracoState, hand: Card[], changes: Partial<BuracoState>): BuracoState {
  return { ...state, ...changes, hands: state.hands.map((old, seat) => (seat === state.turn ? hand : old)) };
}

function snapshot(state: BuracoState) {
  return {
    hand: handOf(state),
    melds: state.melds[teamOf(state.turn)],
    pile: state.pile,
    phase: state.phase as "draw" | "play",
  };
}

function withMelds(state: BuracoState, melds: Meld[]): [Meld[], Meld[]] {
  return teamOf(state.turn) === 0 ? [melds, state.melds[1]] : [state.melds[0], melds];
}

function takeMorto(state: BuracoState, idle: boolean): BuracoState {
  const team = teamOf(state.turn);
  const [morto, ...mortos] = state.mortos;
  const mortosTaken: [number, number] = [...state.mortosTaken];
  mortosTaken[team]++;
  const idleMortos = idle ? [...state.idleMortos, state.turn] : state.idleMortos;
  // As cartas novas já foram vistas, então a vez não pode mais ser desfeita.
  return withTurn(state, morto, { mortos, mortosTaken, idleMortos, undo: [], event: { type: "morto", seat: state.turn } });
}

const finish = (state: BuracoState, event: BuracoEvent): BuracoState => ({
  ...state,
  phase: "over",
  undo: [],
  event,
  outSeat: event.type === "out" ? event.seat : null,
});

/** Coloca cartas da mão da vez na mesa, com todas as regras de batida. */
function layCards(state: BuracoState, use: MeldUse): BuracoState | BuracoError {
  const team = teamOf(state.turn);
  const hand = handOf(state);
  if (!use.cards.length || use.cards.some((card) => !hand.includes(card))) return "invalidMeld";
  const melds = state.melds[team];
  const old = use.meld === undefined ? undefined : melds[use.meld];
  if (use.meld !== undefined && !old) return "invalidMeld";
  const arranged = arrangeMeld([...(old?.cards ?? []), ...use.cards], state.rules, old?.kind);
  if (!arranged) return "invalidMeld";

  const rest = without(hand, use.cards);
  const becameCanasta = arranged.cards.length >= CANASTA_SIZE && (old?.cards.length ?? 0) < CANASTA_SIZE;
  const next = withTurn(state, rest, {
    melds: withMelds(state, old ? melds.map((meld) => (meld === old ? arranged : meld)) : [...melds, arranged]),
    undo: [...state.undo, snapshot(state)],
    fresh: [...state.fresh, ...use.cards],
    event: { type: becameCanasta ? "canasta" : old ? "add" : "meld", seat: state.turn },
  });
  // Com uma carta só, o descarte obrigatório já seria a batida.
  if (rest.length < 2 && !canEmptyHand(next, team)) return "needCanasta";
  if (rest.length > 0) return next;
  if (openingMissing(next) > 0) return "needMinimum";
  return canTakeMorto(next, team) ? takeMorto(next, false) : finish(next, { type: "out", seat: state.turn });
}

function endTurn(state: BuracoState): BuracoState {
  let { stock, mortos } = state;
  if (!stock.length) {
    // Sem monte, um morto que ninguém pegou pode virar o novo monte; se não, a rodada acaba.
    if (!mortos.length || !state.rules.mortoToStock) return finish(state, { type: "stockOut", seat: state.turn });
    [stock, ...mortos] = mortos;
  }
  return {
    ...state,
    stock,
    mortos,
    turn: (state.turn + 1) % state.hands.length,
    phase: "draw",
    opening: false,
    pileBlocked: false,
    returnBlocked: null,
    refusable: null,
    undo: [],
  };
}

/** Marca o começo de fato da vez: vale o mínimo de descida e o morto deixa de estar parado. */
function beginPlay(state: BuracoState): Partial<BuracoState> {
  const team = teamOf(state.turn);
  const idleMortos = state.idleMortos.filter((seat) => seat !== state.turn);
  return { phase: "play", idleMortos, opening: state.melds[team].length === 0 && isVulnerable(state, team) };
}

function takePile(state: BuracoState, use: MeldUse | undefined): BuracoState | BuracoError {
  if (!state.pile.length) return "pileEmpty";
  if (state.pileBlocked) return "pileBlocked";
  const top = state.pile[state.pile.length - 1];
  const free = state.rules.pile === "free";
  const taken = withTurn(state, [...handOf(state), ...state.pile], {
    ...beginPlay(state),
    pile: [],
    // Lixo livre não revela nada e não precisa voltar; o justificado volta se faltar o mínimo.
    undo: free ? [] : [snapshot(state)],
    fresh: [...state.pile],
    returnBlocked: free && state.pile.length === 1 ? top : null,
    event: { type: "pile", seat: state.turn, count: state.pile.length },
  });
  if (free) return taken;
  if (!use?.cards.includes(top)) return "justify";
  if (use.cards.some((card) => card !== top && !handOf(state).includes(card))) return "justify";
  // Curinga em cima do lixo só serve para abrir um jogo novo.
  if (use.meld !== undefined && (state.rules.pile === "hand" || isWild(top))) return "justify";
  const laid = layCards(taken, use);
  if (typeof laid === "string") return laid === "invalidMeld" ? "justify" : laid;
  // Pegar o lixo e justificar são um passo só na hora de desfazer.
  return { ...laid, undo: laid.undo.slice(0, 1), event: laid.event.type === "morto" || laid.event.type === "out" ? laid.event : taken.event };
}

/** Só dá para devolver o lixo justificado quando o mínimo da primeira descida não foi alcançado. */
export function canUndo(state: BuracoState) {
  const last = state.undo[state.undo.length - 1];
  return state.phase === "play" && last !== undefined && (last.phase === "play" || openingPending(state));
}

/** A primeira carta da rodada só pode ser recusada antes de baixar qualquer jogo. */
export const canRefuse = (state: BuracoState) =>
  state.phase === "play" && state.refusable !== null && state.melds[teamOf(state.turn)].length === 0 && state.stock.length > 0;

/** Aplica uma jogada de quem está na vez; devolve o motivo quando ela não é permitida. */
export function play(state: BuracoState, action: BuracoAction): BuracoState | BuracoError {
  if (action.type === "draw" || action.type === "pile") {
    if (state.phase !== "draw") return "phase";
    if (action.type === "pile") return takePile(state, action.use);
    const card = state.stock[0];
    return withTurn(state, [...handOf(state), card], {
      ...beginPlay(state),
      stock: state.stock.slice(1),
      // O lixo só está vazio na hora de comprar na primeira vez da rodada.
      refusable: state.rules.firstRefusal && !state.pile.length ? card : null,
      undo: [],
      fresh: [card],
      event: { type: "draw", seat: state.turn },
    });
  }
  if (state.phase !== "play") return "phase";
  if (action.type === "refuse") {
    if (!canRefuse(state)) return "phase";
    const refused = state.refusable!;
    const card = state.stock[0];
    return withTurn(state, [...without(handOf(state), [refused]), card], {
      stock: state.stock.slice(1),
      pile: [refused],
      refusable: null,
      fresh: [card],
      event: { type: "refuse", seat: state.turn, card: refused },
    });
  }
  if (action.type === "meld") return layCards(state, action);

  if (action.type === "undo") {
    if (!canUndo(state)) return "phase";
    const last = state.undo[state.undo.length - 1];
    return withTurn(state, last.hand, {
      melds: withMelds(state, last.melds),
      pile: last.pile,
      phase: last.phase,
      pileBlocked: last.phase === "draw" || state.pileBlocked,
      undo: state.undo.slice(0, -1),
    });
  }

  const hand = handOf(state);
  const team = teamOf(state.turn);
  if (!hand.includes(action.card)) return "phase";
  if (openingPending(state)) return "needMinimum";
  if (action.card === state.returnBlocked && hand.length > 1) return "returnBlocked";
  if (hand.length === 1 && !canEmptyHand(state, team)) return "needCanasta";
  const next = withTurn(state, without(hand, [action.card]), {
    pile: [...state.pile, action.card],
    event: { type: "discard", seat: state.turn, card: action.card },
  });
  if (hand.length > 1) return endTurn(next);
  if (canTakeMorto(next, team)) return endTurn(takeMorto(next, true));
  return finish(next, { type: "out", seat: state.turn });
}

/* ---------- Possibilidades ---------- */

/** Uma carta de cada valor e naipe: cópias iguais dariam jogadas iguais. */
function distinct(cards: Card[]) {
  const seen = new Set<number>();
  return cards.filter((card) => {
    const face = isJoker(card) ? -1 : card % 52;
    return seen.has(face) ? false : Boolean(seen.add(face));
  });
}

/** Jogos novos mínimos (três cartas) que saem destas cartas, com no máximo um curinga. */
export function newMelds(cards: Card[], rules: BuracoRules): Card[][] {
  const result: Card[][] = [];
  const wilds = distinct(cards.filter(isWild));
  for (let suit = 0; suit < 4; suit++) {
    const at = new Map<number, Card>();
    for (const card of cards) {
      if (isJoker(card) || suitOf(card) !== suit) continue;
      at.set(rankOf(card), card);
      if (rankOf(card) === 1) at.set(14, card);
    }
    for (let low = 1; low <= 12; low++) {
      const found = [low, low + 1, low + 2].map((place) => at.get(place)).filter((card) => card !== undefined);
      if (found.length === 3) result.push(found);
      else if (found.length === 2) {
        for (const wild of wilds) if (!found.includes(wild)) result.push([...found, wild]);
      }
    }
  }
  if (rules.sets !== "none") {
    for (const rank of rules.sets === "aces" ? [1] : [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
      const same = cards.filter((card) => rankOf(card) === rank);
      if (same.length >= 3) result.push(same.slice(0, 3));
      if (same.length === 2) for (const wild of wilds) result.push([...same, wild]);
    }
  }
  return result;
}

/** Tudo o que estas cartas podem fazer na mesa da dupla, em passos pequenos. */
export function meldUses(cards: Card[], melds: Meld[], rules: BuracoRules): MeldUse[] {
  const uses: MeldUse[] = newMelds(cards, rules).map((found) => ({ cards: found }));
  const single = distinct(cards);
  const wilds = single.filter(isWild);
  melds.forEach((meld, index) => {
    const fits = (extra: Card[]) => arrangeMeld([...meld.cards, ...extra], rules, meld.kind) !== null;
    for (const card of single) {
      if (fits([card])) uses.push({ cards: [card], meld: index });
      else if (!isWild(card)) {
        for (const wild of wilds) if (fits([card, wild])) uses.push({ cards: [card, wild], meld: index });
      }
    }
  });
  return uses;
}

/** Formas de justificar a carta de cima do lixo agora. Vazio também quando o lixo é livre. */
export function pileUses(state: BuracoState): MeldUse[] {
  if (state.phase !== "draw" || !state.pile.length || state.pileBlocked || state.rules.pile === "free") return [];
  const top = state.pile[state.pile.length - 1];
  // A de cima vem primeiro para ela, e não uma cópia da mão, representar a sua face.
  const twin = (card: Card) => !isJoker(card) && !isJoker(top) && card % 52 === top % 52;
  const hand = handOf(state).filter((card) => !twin(card) && !(isJoker(card) && isJoker(top)));
  const twins = handOf(state).filter((card) => !hand.includes(card));
  const uses = meldUses([top, ...hand], state.melds[teamOf(state.turn)], state.rules);
  if (state.rules.sets !== "none" && !isWild(top)) {
    const same = [top, ...twins, ...hand.filter((card) => rankOf(card) === rankOf(top))];
    if (twins.length && same.length >= 3) uses.push({ cards: same.slice(0, 3) });
    if (twins.length && same.length === 2) {
      for (const wild of distinct(hand.filter(isWild))) uses.push({ cards: [...same, wild] });
    }
  } else if (isWild(top) && !isJoker(top) && twins.length) {
    // Dois 2 iguais: um natural e o outro de curinga.
    for (const natural of hand) {
      if (suitOf(natural) === suitOf(top) && [1, 3, 4].includes(rankOf(natural))) uses.push({ cards: [top, twins[0], natural] });
    }
  }
  return uses.filter((use) => use.cards.includes(top) && typeof play(state, { type: "pile", use }) !== "string");
}

/* ---------- Pontos ---------- */

export function roundScore(state: BuracoState, team: Team): RoundScore {
  const melds = state.melds[team];
  const cards = melds.reduce((total, meld) => total + sumPoints(meld.cards), 0);
  const canastas = melds.reduce((total, meld) => {
    const kind = canastaKind(meld, state.rules);
    return total + (kind ? CANASTA_POINTS[kind] : 0);
  }, 0);
  const hand = state.hands.reduce((total, held, seat) => {
    // As cartas de um morto pego e não jogado não contam: ele vale como não pego.
    if (teamOf(seat) !== team || state.idleMortos.includes(seat)) return total;
    return total - sumPoints(held);
  }, 0);
  const played = state.mortosTaken[team] - state.idleMortos.filter((seat) => teamOf(seat) === team).length;
  const morto = (state.rules.mortoBonus ? played * 100 : 0) - (state.rules.mortoPenalty && played === 0 ? 100 : 0);
  const out = state.outSeat !== null && teamOf(state.outSeat) === team ? 100 : 0;
  return { cards, canastas, hand, morto, out, total: cards + canastas + hand + morto + out };
}

export function totals(state: BuracoState): [number, number] {
  return [state.scores[0] + roundScore(state, 0).total, state.scores[1] + roundScore(state, 1).total];
}

/** Dupla vencedora da partida, ou null se ela continua (empate pede mais uma rodada). */
export function matchWinner(state: BuracoState): Team | null {
  if (state.phase !== "over") return null;
  const [ours, theirs] = totals(state);
  if (ours === theirs || (state.rules.target > 0 && Math.max(ours, theirs) < state.rules.target)) return null;
  return ours > theirs ? 0 : 1;
}

/* ---------- Partida salva ---------- */

export function isValidRules(value: unknown): value is BuracoRules {
  const rules = value as BuracoRules | null;
  return (
    Boolean(rules) &&
    typeof rules === "object" &&
    ["free", "table", "hand"].includes(rules!.pile) &&
    ["none", "aces", "all"].includes(rules!.sets) &&
    ["clean", "any", "none"].includes(rules!.goOut) &&
    [0, 1500, 3000].includes(rules!.target) &&
    [
      rules!.pileVisible,
      rules!.jokers,
      rules!.royal,
      rules!.vulnerable,
      rules!.bothMortos,
      rules!.mortoPenalty,
      rules!.mortoBonus,
      rules!.mortoToStock,
      rules!.firstRefusal,
    ].every((flag) => typeof flag === "boolean")
  );
}

/** Partidas salvas antes de o morto ter regras próprias guardavam só se cada dupla já o tinha pego. */
export function upgradeState(value: unknown): unknown {
  const old = value as { rules?: object; tookMorto?: boolean[]; idleMorto?: (Seat | null)[] } | null;
  if (!old || typeof old !== "object" || !Array.isArray(old.tookMorto) || !Array.isArray(old.idleMorto)) return value;
  const { tookMorto, idleMorto, ...rest } = old;
  return {
    ...rest,
    rules: { ...COMMON_RULES, ...old.rules },
    mortosTaken: tookMorto.map(Number),
    idleMortos: idleMorto.filter((seat) => seat !== null),
    refusable: null,
  };
}

export function isValidState(value: unknown): value is BuracoState {
  try {
    const state = value as BuracoState;
    if (!isValidRules(state.rules) || !["solo", "pairs"].includes(state.mode)) return false;
    if (state.hands.length !== (state.mode === "pairs" ? 4 : 2) || state.melds.length !== 2) return false;
    if (!["draw", "play", "over"].includes(state.phase) || !Number.isInteger(state.hands[state.turn].length)) return false;
    if (state.phase === "draw" && !state.stock.length) return false;
    if (![...state.scores, state.round, state.starter].every(Number.isInteger)) return false;
    if (![state.undo, state.fresh, state.mortosTaken, state.idleMortos].every(Array.isArray) || !state.event?.type) return false;
    if (state.mortosTaken.length !== 2 || ![...state.mortosTaken, ...state.idleMortos].every(Number.isInteger)) return false;
    if (state.refusable !== null && !Number.isInteger(state.refusable)) return false;
    const melds = state.melds.flat();
    if (!melds.every((meld) => arrangeMeld(meld.cards, state.rules, meld.kind))) return false;
    // Todas as cartas do baralho, cada uma em um só lugar.
    const all = [...state.hands.flat(), ...state.stock, ...state.pile, ...state.mortos.flat(), ...melds.flatMap((meld) => meld.cards)];
    const size = state.rules.jokers ? DECK_SIZE : JOKER_START;
    return all.length === size && new Set(all).size === size && all.every((card) => Number.isInteger(card) && card >= 0 && card < size);
  } catch {
    return false;
  }
}
