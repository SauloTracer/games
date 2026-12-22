import { dealGame, SUITS } from "@/components/solitaire/game/engine";
import type { Card, DrawCount, SolitaireState } from "@/components/solitaire/game/types";

/**
 * Procura uma solução para uma partida recém-distribuída, enxergando todas as cartas. É uma busca em
 * profundidade que não repete posições e tenta antes as jogadas mais promissoras. Serve para só entregar
 * partidas que têm solução.
 *
 * As cartas viram números (naipe * 13 + valor - 1), com os naipes na ordem de `SUITS`: espadas, copas,
 * ouros, paus. Virar o monte não conta como jogada: a busca já olha todas as cartas que dá para alcançar.
 */

/** Uma jogada da solução: a carta que lidera e a coluna de destino (ou a fundação do naipe dela). */
export type SolutionStep = { card: string; to: "foundation" | number };

type Position = {
  columns: number[][];
  /** Quantas cartas de cada coluna estão viradas para baixo. */
  hidden: number[];
  /** Quantas cartas de cada naipe já subiram. */
  up: number[];
  /** Monte e descarte juntos, na ordem em que as cartas são viradas. */
  talon: number[];
  /** Quantas cartas do `talon` estão no descarte. */
  drawn: number;
};

type Step = { card: number; from: "talon" | "foundation" | number; to: "foundation" | number };
type Frame = { position: Position; step: Step | null; options: Step[]; next: number };

/**
 * Posições visitadas antes de desistir de uma distribuição e sortear outra. É um número fixo, e não um
 * tempo, para dar o mesmo resultado em todo aparelho.
 */
const NODE_LIMIT = 4_000;
const KING = 12;

const suitOf = (card: number) => Math.floor(card / 13);
const rankOf = (card: number) => card % 13;
const isRedSuit = (suit: number) => suit === 1 || suit === 2;
const encode = (card: Card) => SUITS.indexOf(card.suit) * 13 + card.rank - 1;
const decode = (card: number) => `${SUITS[suitOf(card)]}-${rankOf(card) + 1}`;
const stacks = (below: number, card: number) =>
  rankOf(card) === rankOf(below) - 1 && isRedSuit(suitOf(card)) !== isRedSuit(suitOf(below));

function toPosition(state: SolitaireState): Position {
  const up = [0, 0, 0, 0];
  for (const pile of state.foundations) {
    if (pile.length) {
      up[SUITS.indexOf(pile[0].suit)] = pile.length;
    }
  }
  return {
    columns: state.tableau.map((column) => column.map(encode)),
    hidden: state.tableau.map((column) => column.filter((card) => !card.faceUp).length),
    up,
    talon: [...state.waste, ...[...state.stock].reverse()].map(encode),
    drawn: state.waste.length,
  };
}

/** A ordem das colunas não muda a posição. Nem o descarte, quando recomeçar o monte mostra as mesmas cartas. */
function keyOf({ columns, hidden, up, talon, drawn }: Position, drawCount: DrawCount) {
  const piles = columns
    .map((column, index) => String.fromCharCode(48 + hidden[index], ...column.map((card) => card + 48)))
    .sort();
  const offset = drawn % drawCount === 0 || drawn === talon.length ? 0 : drawn;
  return `${piles.join("!")}#${String.fromCharCode(offset + 48, ...up.map((count) => count + 48), ...talon.map((card) => card + 48))}`;
}

/** Nenhuma carta que ainda está em jogo precisa desta como apoio, então subir nunca atrapalha. */
function isSafe(card: number, up: number[]) {
  const suit = suitOf(card);
  const rank = rankOf(card);
  return up.every((count, other) => {
    if (other === suit) {
      return true;
    }
    return isRedSuit(other) === isRedSuit(suit) ? count >= rank - 1 : count >= rank;
  });
}

/** Cartas do monte que dá para alcançar só virando (e recomeçando) o monte. */
function reachable({ talon, drawn }: Position, drawCount: DrawCount) {
  const counts = new Set<number>();
  if (drawn) {
    counts.add(drawn);
  }
  for (const start of [drawn, 0]) {
    for (let count = start; count < talon.length; ) {
      count = Math.min(count + drawCount, talon.length);
      counts.add(count);
    }
  }
  return [...counts].map((count) => talon[count - 1]);
}

/** Jogadas possíveis, das mais para as menos promissoras. Uma subida segura dispensa as outras. */
function listSteps(position: Position, drawCount: DrawCount): Step[] {
  const { columns, hidden, up } = position;
  const found: Array<{ step: Step; order: number }> = [];
  const add = (order: number, card: number, from: Step["from"], to: Step["to"]) =>
    found.push({ step: { card, from, to }, order });
  const rises = (card: number) => up[suitOf(card)] === rankOf(card);
  const firstEmpty = columns.findIndex((column) => !column.length);

  for (let from = 0; from < columns.length; from += 1) {
    const column = columns[from];
    if (!column.length) {
      continue;
    }
    const top = column[column.length - 1];
    if (rises(top)) {
      if (isSafe(top, up)) {
        return [{ card: top, from, to: "foundation" }];
      }
      add(hidden[from] && hidden[from] === column.length - 1 ? 1 : 4, top, from, "foundation");
    }
    for (let index = hidden[from]; index < column.length; index += 1) {
      const card = column[index];
      // Partir uma sequência só vale a pena se a carta descoberta puder subir.
      if (index > hidden[from] && !rises(column[index - 1])) {
        continue;
      }
      if (rankOf(card) === KING) {
        if (firstEmpty >= 0 && index > 0) {
          add(2, card, from, firstEmpty);
        }
        continue;
      }
      const order = index > hidden[from] ? 5 : index ? 1 : 6;
      columns.forEach((target, to) => {
        if (to !== from && target.length && stacks(target[target.length - 1], card)) {
          add(order, card, from, to);
        }
      });
    }
  }

  for (const card of reachable(position, drawCount)) {
    if (rises(card)) {
      // Virando 3, tirar uma carta muda quais aparecem depois, então a subida não é sempre segura.
      if (drawCount === 1 && isSafe(card, up)) {
        return [{ card, from: "talon", to: "foundation" }];
      }
      add(3, card, "talon", "foundation");
    }
    if (rankOf(card) === KING) {
      if (firstEmpty >= 0) {
        add(4, card, "talon", firstEmpty);
      }
      continue;
    }
    columns.forEach((target, to) => {
      if (target.length && stacks(target[target.length - 1], card)) {
        add(6, card, "talon", to);
      }
    });
  }

  up.forEach((count, suit) => {
    if (count < 2) {
      return;
    }
    const card = suit * 13 + count - 1;
    columns.forEach((target, to) => {
      if (target.length ? stacks(target[target.length - 1], card) : rankOf(card) === KING && to === firstEmpty) {
        add(9, card, "foundation", to);
      }
    });
  });

  return found.sort((a, b) => a.order - b.order).map(({ step }) => step);
}

function applyStep(position: Position, { card, from, to }: Step): Position {
  const next: Position = {
    columns: position.columns.slice(),
    hidden: position.hidden.slice(),
    up: position.up.slice(),
    talon: position.talon,
    drawn: position.drawn,
  };
  let moving = [card];
  if (from === "talon") {
    next.drawn = position.talon.indexOf(card);
    next.talon = position.talon.filter((other) => other !== card);
  } else if (from === "foundation") {
    next.up[suitOf(card)] -= 1;
  } else {
    const column = position.columns[from];
    const index = column.indexOf(card);
    moving = column.slice(index);
    next.columns[from] = column.slice(0, index);
    if (index && next.hidden[from] === index) {
      next.hidden[from] -= 1;
    }
  }
  if (to === "foundation") {
    next.up[suitOf(card)] += 1;
  } else {
    next.columns[to] = [...next.columns[to], ...moving];
  }
  return next;
}

/** Devolve as jogadas de uma solução, ou `null` se não achou nenhuma dentro do limite de posições. */
export function findSolution(state: SolitaireState, nodeLimit = NODE_LIMIT): SolutionStep[] | null {
  const { drawCount } = state;
  const start = toPosition(state);
  const seen = new Set([keyOf(start, drawCount)]);
  const path: Frame[] = [{ position: start, step: null, options: listSteps(start, drawCount), next: 0 }];

  while (path.length) {
    const frame = path[path.length - 1];
    if (frame.position.up.every((count) => count === 13)) {
      return path.flatMap(({ step }) => (step ? [{ card: decode(step.card), to: step.to }] : []));
    }
    const step = frame.options[frame.next];
    if (!step) {
      path.pop();
      continue;
    }
    frame.next += 1;
    const position = applyStep(frame.position, step);
    const key = keyOf(position, drawCount);
    if (seen.has(key)) {
      continue;
    }
    if (seen.size >= nodeLimit) {
      return null;
    }
    seen.add(key);
    path.push({ position, step, options: listSteps(position, drawCount), next: 0 });
  }
  return null;
}

/** Embaralha até sair uma partida com solução conhecida. Em geral bastam uma ou duas tentativas. */
export function dealSolvableGame(drawCount: DrawCount, random: () => number = Math.random): SolitaireState {
  for (;;) {
    const state = dealGame(drawCount, random);
    if (findSolution(state)) {
      return state;
    }
  }
}
