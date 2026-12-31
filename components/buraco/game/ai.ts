import {
  arrangeMeld,
  CANASTA_POINTS,
  canastaKind,
  canRefuse,
  canUndo,
  cardPoints,
  handOf,
  hasRequiredCanasta,
  isWild,
  meldUses,
  openingPending,
  pileUses,
  play,
  rankOf,
  suitOf,
  teamOf,
} from "@/components/buraco/game/engine";
import type { BuracoAction, BuracoDifficulty, BuracoState, Card, Meld } from "@/components/buraco/game/types";

/**
 * O computador só usa o que uma pessoa atenta saberia: a própria mão, a mesa e o lixo
 * (que todos viram ser formado). Nunca olha a mão dos outros, o monte ou os mortos.
 */

/** Chance aproximada de um jogo com N cartas virar canastra. */
const PROGRESS = [0, 0, 0, 0.12, 0.22, 0.38, 0.62];

type Attitude = { wild: number; card: number };
/** Normal: guarda curingas para quando valem a pena. */
const PATIENT: Attitude = { wild: 45, card: 5 };
/** Quer ficar sem cartas: tudo o que sai da mão é lucro. */
const EMPTYING: Attitude = { wild: 0, card: 25 };

function meldValue(meld: Meld, state: BuracoState) {
  const size = meld.cards.length;
  const kind = canastaKind(meld, state.rules);
  const points = meld.cards.reduce((total, card) => total + cardPoints(card), 0);
  if (kind) {
    const towardReal = state.rules.royal && kind === "clean" && meld.kind === "run" ? (size - 7) * 14 : 0;
    return points + CANASTA_POINTS[kind] + towardReal;
  }
  return points + (meld.wild < 0 ? 200 : 100) * PROGRESS[size] * (meld.kind === "set" ? 0.7 : 1);
}

function handValue(hand: Card[], state: BuracoState, attitude: Attitude) {
  let value = 0;
  hand.forEach((card, index) => {
    if (isWild(card)) {
      value += attitude.wild;
      return;
    }
    value -= attitude.card + cardPoints(card) * 0.4;
    for (let other = index + 1; other < hand.length; other++) {
      const pair = hand[other];
      if (isWild(pair)) continue;
      if (suitOf(card) === suitOf(pair)) {
        const gap = Math.abs(rankOf(card) - rankOf(pair));
        const distance = Math.min(gap, rankOf(card) === 1 || rankOf(pair) === 1 ? 13 - gap : gap);
        if (distance === 1) value += 7;
        else if (distance === 2) value += 4;
      }
      if (rankOf(card) === rankOf(pair) && (state.rules.sets === "all" || (state.rules.sets === "aces" && rankOf(card) === 1))) {
        value += 6;
      }
    }
  });
  return value;
}

/** Quanto a situação vale para quem ocupa `seat`, com a mão que tiver. */
function evaluate(state: BuracoState, seat: number, attitude: Attitude) {
  const team = teamOf(seat);
  let value = state.melds[team].reduce((total, meld) => total + meldValue(meld, state), 0);
  if (!hasRequiredCanasta(state, team)) {
    // Sem a canastra exigida não dá para bater: o jogo mais perto dela ganha peso.
    const closest = Math.max(
      0,
      ...state.melds[team].map((meld) => (state.rules.goOut === "any" || meld.wild < 0 ? PROGRESS[Math.min(6, meld.cards.length)] : 0)),
    );
    value += closest * 120;
  } else value += 150;
  value += state.mortosTaken[team] * (state.rules.mortoBonus ? 160 : 90);
  if (state.outSeat !== null) return value + 300;
  return value + (state.event.type === "morto" ? 0 : handValue(state.hands[seat], state, attitude));
}

type Plan = { actions: BuracoAction[]; state: BuracoState };

/** Baixa, passo a passo, sempre a jogada que mais melhora a situação. */
function layDown(state: BuracoState, attitude: Attitude, noise: number): Plan {
  const seat = state.turn;
  const actions: BuracoAction[] = [];
  let current = state;
  let value = evaluate(current, seat, attitude);
  while (current.phase === "play" && !(actions.length && current.event.type === "morto")) {
    let best: { action: BuracoAction; state: BuracoState; value: number } | null = null;
    for (const use of meldUses(handOf(current), current.melds[teamOf(seat)], current.rules)) {
      const action: BuracoAction = { type: "meld", ...use };
      const next = play(current, action);
      if (typeof next === "string") continue;
      const nextValue = evaluate(next, seat, attitude) - Math.random() * noise;
      if (nextValue > (best?.value ?? value)) best = { action, state: next, value: nextValue };
    }
    if (!best) break;
    actions.push(best.action);
    current = best.state;
    value = best.value;
  }
  return { actions, state: current };
}

const emptied = (before: BuracoState, after: BuracoState) => {
  const team = teamOf(before.turn);
  return after.phase === "over" || after.mortosTaken[team] > before.mortosTaken[team];
};

/** Melhor descida da vez, ou null se ela começou e não tem como chegar ao mínimo. */
function planMelds(state: BuracoState, difficulty: BuracoDifficulty): Plan | null {
  const patient = layDown(state, PATIENT, difficulty === "easy" ? 30 : 0);
  const canDiscard = (plan: Plan) => plan.state.phase === "over" || !openingPending(plan.state);
  if (difficulty === "hard" || !canDiscard(patient)) {
    const emptying = layDown(state, EMPTYING, 0);
    // Com uma carta sobrando, o próprio descarte já é a batida.
    const reaches = emptied(state, emptying.state) || handOf(emptying.state).length === 1;
    if (canDiscard(emptying) && (reaches || !canDiscard(patient))) return emptying;
  }
  if (canDiscard(patient)) return patient;
  return openingPending(state) ? null : { actions: [], state };
}

const fits = (card: Card, meld: Meld, state: BuracoState) => arrangeMeld([...meld.cards, card], state.rules, meld.kind) !== null;

/** Quanto ajuda os adversários deixar esta carta no lixo. */
function danger(card: Card, state: BuracoState) {
  const useful = state.melds[teamOf(state.turn + 1)].filter((meld) => fits(card, meld, state));
  if (isWild(card)) return 70;
  if (!useful.length) return 0;
  const completes = useful.some((meld) => meld.cards.length === 6);
  return 18 + (completes ? 70 : 0) + Math.min(60, state.pile.length * 4);
}

function chooseDiscard(state: BuracoState, difficulty: BuracoDifficulty): BuracoAction {
  const seat = state.turn;
  let best: BuracoAction | null = null;
  let bestValue = -Infinity;
  for (const card of handOf(state)) {
    const action: BuracoAction = { type: "discard", card };
    if (typeof play(state, action) === "string") continue;
    const rest = handOf(state).filter((held) => held !== card);
    const value =
      handValue(rest, state, PATIENT) - (difficulty === "hard" ? danger(card, state) : Math.random() * 14 + (isWild(card) ? 20 : 0));
    // Não joga fora o que ainda serve na própria mesa.
    const ours = state.melds[teamOf(seat)].some((meld) => !isWild(card) && fits(card, meld, state)) ? 12 : 0;
    if (value - ours > bestValue) {
      best = action;
      bestValue = value - ours;
    }
  }
  return best ?? { type: "undo" };
}

function chooseDraw(state: BuracoState, difficulty: BuracoDifficulty): BuracoAction {
  const seat = state.turn;
  if (!state.pile.length || state.pileBlocked) return { type: "draw" };
  const options: BuracoAction[] =
    state.rules.pile === "free" ? [{ type: "pile" }] : pileUses(state).map((use) => ({ type: "pile", use }));
  if (!options.length || (difficulty === "easy" && Math.random() < 0.35)) return { type: "draw" };

  const valueOf = (from: BuracoState) => {
    const plan = planMelds(from, "hard");
    return plan ? evaluate(plan.state, seat, PATIENT) : -Infinity;
  };
  // Comparação sem comprar de verdade: uma carta nova do monte vale em média uns pontos a mais.
  let best: BuracoAction = { type: "draw" };
  let bestValue = valueOf({ ...state, phase: "play" }) + (difficulty === "easy" ? 45 : 14);
  for (const action of options) {
    const taken = play(state, action);
    if (typeof taken === "string") continue;
    const value = taken.phase === "over" ? evaluate(taken, seat, PATIENT) : valueOf(taken);
    if (value > bestValue) {
      best = action;
      bestValue = value;
    }
  }
  return best;
}

/** A primeira carta comprada não entra em jogo nem combina com a mão: trocar por outra só ajuda. */
function isDeadweight(state: BuracoState, plan: Plan) {
  const card = state.refusable!;
  if (isWild(card) || plan.actions.some((action) => action.type === "meld" && action.cards.includes(card))) return false;
  const hand = handOf(state);
  const rest = hand.filter((held) => held !== card);
  return handValue(hand, state, PATIENT) < handValue(rest, state, PATIENT);
}

/** Próximas jogadas do computador, em ordem. Pode vir só parte da vez; é só chamar de novo. */
export function chooseCpuActions(state: BuracoState, difficulty: BuracoDifficulty): BuracoAction[] {
  if (state.phase === "draw") return [chooseDraw(state, difficulty)];
  const plan = planMelds(state, difficulty);
  if (!plan) return canUndo(state) ? [{ type: "undo" }] : [chooseDiscard(state, difficulty)];
  if (canRefuse(state) && isDeadweight(state, plan)) return [{ type: "refuse" }];
  if (plan.actions.length) return plan.actions;
  return [chooseDiscard(state, difficulty)];
}
