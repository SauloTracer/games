import { CELL_COUNT, COLUMN_COUNT, foundationFor } from "@/components/freecell/game/engine";
import type { Card, FreecellMove, FreecellState, FreecellSource, FreecellTarget, Suit } from "@/components/freecell/game/types";

/**
 * Procura uma solução a partir de qualquer posição. É uma busca "melhor primeiro": abre antes as
 * posições com mais cartas nas fundações e menos cartas presas. Serve para só entregar partidas que
 * têm solução e para a Dica apontar uma jogada que leva mesmo à vitória.
 *
 * As cartas viram números (naipe * 13 + valor - 1), com os naipes na ordem espadas, copas, paus,
 * ouros: naipe ímpar é vermelho.
 */

const SUIT_ORDER: Suit[] = ["spades", "hearts", "clubs", "diamonds"];
/**
 * Pesos da estimativa. Quando um jeito de avaliar empaca, outro costuma resolver, então a busca recomeça
 * com o próximo. O limite de posições é fixo (não depende do tempo) para dar o mesmo resultado em todo aparelho.
 */
type Profile = { nodeLimit: number; up: number; cell: number; covered: number; broken: number; buried: number; empty: number; depth: number };
const PROFILES: Profile[] = [
  { nodeLimit: 12_000, up: 2, cell: 2, covered: 2, broken: 1, buried: 2, empty: 3, depth: 0.2 },
  { nodeLimit: 12_000, up: 4, cell: 3, covered: 1, broken: 2, buried: 1, empty: 6, depth: 0.1 },
  { nodeLimit: 12_000, up: 1, cell: 1, covered: 3, broken: 1, buried: 1, empty: 2, depth: 0 },
  { nodeLimit: 40_000, up: 3, cell: 4, covered: 2, broken: 0, buried: 3, empty: 4, depth: 0.5 },
];
/** Posições por fatia, para a página não travar durante a busca. */
const NODES_PER_SLICE = 600;

type Position = { columns: number[][]; cells: number[]; up: number[] };

/** Jogada interna: a carta que lidera, quantas vão junto e em cima de qual carta (ou espaço) ela fica. */
type Step = { card: number; onto: number };
const ONTO_CELL = -1;
const ONTO_EMPTY = -2;
const ONTO_FOUNDATION = -3;

type Node = { position: Position; parent: Node | null; step: Step | null; depth: number; score: number };

export type SolveResult = { status: "solved"; plan: Map<string, Step> } | { status: "impossible" } | { status: "unknown" };

const suitOf = (card: number) => Math.floor(card / 13);
const rankOf = (card: number) => card % 13;
const stacks = (below: number, card: number) => rankOf(card) === rankOf(below) - 1 && (suitOf(card) + suitOf(below)) % 2 === 1;
const encode = (card: Card) => SUIT_ORDER.indexOf(card.suit) * 13 + card.rank - 1;

function toPosition(state: FreecellState): Position {
  const up = [0, 0, 0, 0];
  state.foundations.forEach((pile) => {
    if (pile.length) {
      up[SUIT_ORDER.indexOf(pile[0].suit)] = pile.length;
    }
  });
  return {
    columns: state.tableau.map((column) => column.map(encode)),
    cells: state.cells.flatMap((card) => (card ? [encode(card)] : [])),
    up,
  };
}

/** A ordem das colunas e das células não muda a posição, então a chave ignora as duas. */
function keyOf(position: Position) {
  const columns = position.columns.map((column) => String.fromCharCode(...column.map((card) => card + 48))).sort();
  const cells = String.fromCharCode(...position.cells.map((card) => card + 48).sort((a, b) => a - b));
  return `${columns.join("!")}#${cells}`;
}

export function positionKey(state: FreecellState) {
  return keyOf(toPosition(state));
}

/** Sobe tudo que não faz mais falta, como o jogo faz sozinho. Altera a posição recebida. */
function settle(position: Position) {
  const { columns, cells, up } = position;
  const rises = (card: number) => {
    const suit = suitOf(card);
    const rank = rankOf(card);
    return up[suit] === rank && (rank <= 1 || (up[(suit + 1) % 4] >= rank && up[(suit + 3) % 4] >= rank));
  };
  for (let changed = true; changed; ) {
    changed = false;
    for (const column of columns) {
      while (column.length && rises(column[column.length - 1])) {
        up[suitOf(column.pop() as number)] += 1;
        changed = true;
      }
    }
    for (let index = cells.length - 1; index >= 0; index -= 1) {
      if (rises(cells[index])) {
        up[suitOf(cells[index])] += 1;
        cells.splice(index, 1);
        changed = true;
      }
    }
  }
}

function isSolved(position: Position) {
  return position.up.every((count) => count === 13);
}

/** Estimativa de quanto falta: menor é melhor. */
function evaluate({ columns, cells, up }: Position, weights: Profile) {
  let score = cells.length * weights.cell;
  for (let suit = 0; suit < 4; suit += 1) {
    score += (13 - up[suit]) * weights.up;
  }
  for (const column of columns) {
    if (!column.length) {
      score -= weights.empty;
      continue;
    }
    // Cada carta em cima de outra menor do que ela terá que sair do caminho.
    let lowest = 99;
    column.forEach((card, index) => {
      const rank = rankOf(card);
      if (rank > lowest) {
        score += weights.covered;
      }
      lowest = Math.min(lowest, rank);
      if (index > 0 && !stacks(column[index - 1], card)) {
        score += weights.broken;
      }
      // Cartas em cima da próxima que cada fundação espera.
      if (up[suitOf(card)] === rank) {
        score += (column.length - 1 - index) * weights.buried;
      }
    });
  }
  return score;
}

function expand(position: Position): Array<{ step: Step; position: Position }> {
  const { columns, cells, up } = position;
  const result: Array<{ step: Step; position: Position }> = [];
  const freeCells = CELL_COUNT - cells.length;
  const emptyColumns = columns.filter((column) => !column.length).length;
  const firstEmpty = columns.findIndex((column) => !column.length);

  const push = (step: Step, change: (next: Position) => void) => {
    const next = { columns: columns.slice(), cells: cells.slice(), up: up.slice() };
    change(next);
    // `settle` altera as colunas no lugar, então elas precisam ser cópias.
    next.columns = next.columns.map((column) => column.slice());
    settle(next);
    result.push({ step, position: next });
  };

  cells.forEach((card, cellIndex) => {
    const leave = (next: Position) => next.cells.splice(cellIndex, 1);
    if (up[suitOf(card)] === rankOf(card)) {
      push({ card, onto: ONTO_FOUNDATION }, (next) => {
        leave(next);
        next.up[suitOf(card)] += 1;
      });
    }
    columns.forEach((column, index) => {
      if (column.length ? stacks(column[column.length - 1], card) : index === firstEmpty) {
        push({ card, onto: column.length ? column[column.length - 1] : ONTO_EMPTY }, (next) => {
          leave(next);
          next.columns[index] = [...column, card];
        });
      }
    });
  });

  columns.forEach((column, from) => {
    if (!column.length) {
      return;
    }
    const top = column[column.length - 1];
    const without = (count: number) => column.slice(0, column.length - count);
    if (up[suitOf(top)] === rankOf(top)) {
      push({ card: top, onto: ONTO_FOUNDATION }, (next) => {
        next.columns[from] = without(1);
        next.up[suitOf(top)] += 1;
      });
    }
    if (freeCells) {
      push({ card: top, onto: ONTO_CELL }, (next) => {
        next.columns[from] = without(1);
        next.cells.push(top);
      });
    }

    let run = 1;
    while (run < column.length && stacks(column[column.length - run - 1], column[column.length - run])) {
      run += 1;
    }
    for (let count = 1; count <= run; count += 1) {
      const lead = column[column.length - count];
      const moving = column.slice(column.length - count);
      if (count <= (freeCells + 1) * 2 ** emptyColumns) {
        columns.forEach((target, to) => {
          if (to !== from && target.length && stacks(target[target.length - 1], lead)) {
            push({ card: lead, onto: target[target.length - 1] }, (next) => {
              next.columns[from] = without(count);
              next.columns[to] = [...target, ...moving];
            });
          }
        });
      }
      if (firstEmpty >= 0 && count < column.length && count <= (freeCells + 1) * 2 ** (emptyColumns - 1)) {
        push({ card: lead, onto: ONTO_EMPTY }, (next) => {
          next.columns[from] = without(count);
          next.columns[firstEmpty] = moving;
        });
      }
    }
  });

  return result;
}

/** Fila de prioridade (heap binário) pela menor pontuação. */
class Queue {
  private items: Node[] = [];

  get size() {
    return this.items.length;
  }

  push(node: Node) {
    const { items } = this;
    let index = items.push(node) - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (items[parent].score <= node.score) {
        break;
      }
      items[index] = items[parent];
      index = parent;
    }
    items[index] = node;
  }

  pop() {
    const { items } = this;
    const first = items[0];
    const last = items.pop() as Node;
    if (items.length) {
      let index = 0;
      for (;;) {
        let child = index * 2 + 1;
        if (child >= items.length) {
          break;
        }
        if (child + 1 < items.length && items[child + 1].score < items[child].score) {
          child += 1;
        }
        if (items[child].score >= last.score) {
          break;
        }
        items[index] = items[child];
        index = child;
      }
      items[index] = last;
    }
    return first;
  }
}

function buildPlan(goal: Node) {
  const plan = new Map<string, Step>();
  for (let node = goal; node.parent && node.step; node = node.parent) {
    plan.set(keyOf(node.parent.position), node.step);
  }
  return plan;
}

/** Uma busca com um jeito de avaliar. Cada `yield` devolve o controle para quem chamou. */
function* searchWith(state: FreecellState, weights: Profile): Generator<undefined, SolveResult> {
  const start = toPosition(state);
  settle(start);
  const root: Node = { position: start, parent: null, step: null, depth: 0, score: 0 };
  if (isSolved(start)) {
    return { status: "solved", plan: buildPlan(root) };
  }
  const seen = new Set([keyOf(start)]);
  const queue = new Queue();
  queue.push(root);

  for (let opened = 0; queue.size; opened += 1) {
    if (opened >= weights.nodeLimit) {
      return { status: "unknown" };
    }
    if (opened > 0 && opened % NODES_PER_SLICE === 0) {
      yield undefined;
    }
    const node = queue.pop();
    for (const { step, position } of expand(node.position)) {
      const key = keyOf(position);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      const depth = node.depth + 1;
      const child: Node = { position, parent: node, step, depth, score: evaluate(position, weights) + depth * weights.depth };
      if (isSolved(position)) {
        return { status: "solved", plan: buildPlan(child) };
      }
      queue.push(child);
    }
  }
  return { status: "impossible" };
}

function* search(state: FreecellState): Generator<undefined, SolveResult> {
  for (const weights of PROFILES) {
    const result = yield* searchWith(state, weights);
    if (result.status !== "unknown") {
      return result;
    }
  }
  return { status: "unknown" };
}

/** Versão direta, para scripts. */
export function solveNow(state: FreecellState): SolveResult {
  const running = search(state);
  for (;;) {
    const step = running.next();
    if (step.done) {
      return step.value;
    }
  }
}

/** Versão para a tela: respira entre as fatias. Devolve `null` se `isCancelled` disser que não precisa mais. */
export async function solve(state: FreecellState, isCancelled: () => boolean = () => false): Promise<SolveResult | null> {
  const running = search(state);
  for (;;) {
    const step = running.next();
    if (step.done) {
      return step.value;
    }
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (isCancelled()) {
      return null;
    }
  }
}

/** Traduz a jogada do plano para as posições do tabuleiro na tela. */
export function planMove(state: FreecellState, plan: Map<string, Step>): FreecellMove | null {
  const step = plan.get(positionKey(state));
  if (!step) {
    return null;
  }

  let source: FreecellSource | null = null;
  let card: Card | null = null;
  const cell = state.cells.findIndex((item) => item && encode(item) === step.card);
  if (cell >= 0) {
    source = { zone: "cell", index: cell };
    card = state.cells[cell];
  } else {
    for (let index = 0; index < COLUMN_COUNT; index += 1) {
      const cardIndex = state.tableau[index].findIndex((item) => encode(item) === step.card);
      if (cardIndex >= 0) {
        source = { zone: "tableau", index, cardIndex };
        card = state.tableau[index][cardIndex];
      }
    }
  }
  if (!source || !card) {
    return null;
  }

  let target: FreecellTarget | null;
  if (step.onto === ONTO_FOUNDATION) {
    target = foundationFor(state, card);
  } else if (step.onto === ONTO_CELL) {
    target = { zone: "cell", index: state.cells.indexOf(null) };
  } else {
    const index = state.tableau.findIndex((column) =>
      step.onto === ONTO_EMPTY ? !column.length : column.length > 0 && encode(column[column.length - 1]) === step.onto,
    );
    target = { zone: "tableau", index };
  }
  return target && target.index >= 0 ? { source, target } : null;
}
