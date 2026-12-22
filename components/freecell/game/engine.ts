import { createDeck, isRed, shuffle } from "@/components/solitaire/game/engine";
import type { Card, FreecellMove, FreecellSource, FreecellState, FreecellTarget } from "@/components/freecell/game/types";

/**
 * Regras do FreeCell. Funções puras: recebem um estado e devolvem um novo,
 * ou `null` quando a jogada não é permitida.
 */

export const COLUMN_COUNT = 8;
export const CELL_COUNT = 4;
export const FOUNDATION_COUNT = 4;
export const MAX_DEAL = 999_999;

/** Gerador pseudoaleatório pequeno (mulberry32): o número da partida é a semente. */
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function isValidDeal(deal: number) {
  return Number.isInteger(deal) && deal >= 1 && deal <= MAX_DEAL;
}

/** Distribui as 52 cartas abertas em oito colunas: quatro com 7 cartas e quatro com 6. */
export function dealGame(deal: number): FreecellState {
  const deck = shuffle(createDeck(), seededRandom(deal));
  const tableau: Card[][] = Array.from({ length: COLUMN_COUNT }, () => []);
  deck.forEach((card, index) => tableau[index % COLUMN_COUNT].push({ ...card, faceUp: true }));
  return {
    deal,
    cells: Array.from({ length: CELL_COUNT }, () => null),
    foundations: Array.from({ length: FOUNDATION_COUNT }, () => []),
    tableau,
    moves: 0,
  };
}

/** `card` pode ficar em cima de `below` numa coluna: cor alternada e um valor a menos. */
function stacks(below: Card, card: Card) {
  return isRed(below.suit) !== isRed(card.suit) && card.rank === below.rank - 1;
}

/** Cartas que saem juntas: a da célula, ou da carta escolhida até o topo se formarem uma sequência. */
export function getMovingCards(state: FreecellState, source: FreecellSource): Card[] {
  if (source.zone === "cell") {
    const card = state.cells[source.index];
    return card ? [card] : [];
  }
  const cards = (state.tableau[source.index] ?? []).slice(source.cardIndex);
  return cards.every((card, index) => index === 0 || stacks(cards[index - 1], card)) ? cards : [];
}

/**
 * Quantas cartas dá para levar de uma vez. A regra é mover uma por uma; as células e colunas vazias
 * servem de apoio, então (células livres + 1), dobrando a cada coluna vazia que não seja o destino.
 */
export function maxSequenceLength(state: FreecellState, target: FreecellTarget) {
  const freeCells = state.cells.filter((cell) => !cell).length;
  const emptyColumns = state.tableau.filter(
    (column, index) => !column.length && !(target.zone === "tableau" && target.index === index),
  ).length;
  return (freeCells + 1) * 2 ** emptyColumns;
}

/** As cartas encaixam no destino, sem olhar se há espaço para levar todas. */
export function fitsTarget(state: FreecellState, cards: Card[], target: FreecellTarget) {
  const first = cards[0];
  if (!first) {
    return false;
  }
  if (target.zone === "cell") {
    return cards.length === 1 && state.cells[target.index] === null;
  }
  if (target.zone === "foundation") {
    const pile = state.foundations[target.index];
    if (cards.length !== 1 || !pile) {
      return false;
    }
    const top = pile[pile.length - 1];
    return top ? top.suit === first.suit && first.rank === top.rank + 1 : first.rank === 1;
  }
  const column = state.tableau[target.index];
  if (!column) {
    return false;
  }
  return column.length ? stacks(column[column.length - 1], first) : true;
}

function sameSpot(source: FreecellSource, target: FreecellTarget) {
  return source.zone === target.zone && source.index === target.index;
}

export function canMove(state: FreecellState, source: FreecellSource, target: FreecellTarget) {
  const cards = getMovingCards(state, source);
  return !sameSpot(source, target) && fitsTarget(state, cards, target) && cards.length <= maxSequenceLength(state, target);
}

export function moveCards(state: FreecellState, source: FreecellSource, target: FreecellTarget): FreecellState | null {
  if (!canMove(state, source, target)) {
    return null;
  }
  const cards = getMovingCards(state, source);
  const next: FreecellState = {
    ...state,
    cells: [...state.cells],
    foundations: state.foundations.map((pile) => [...pile]),
    tableau: state.tableau.map((column) => [...column]),
    moves: state.moves + 1,
  };

  if (source.zone === "cell") {
    next.cells[source.index] = null;
  } else {
    next.tableau[source.index].splice(source.cardIndex);
  }

  if (target.zone === "cell") {
    next.cells[target.index] = cards[0];
  } else if (target.zone === "foundation") {
    next.foundations[target.index].push(cards[0]);
  } else {
    next.tableau[target.index].push(...cards);
  }
  return next;
}

/** Fundação que aceita a carta agora: a do naipe dela ou, para um Ás, a primeira vazia. */
export function foundationFor(state: FreecellState, card: Card): FreecellTarget | null {
  const index = state.foundations.findIndex((pile) =>
    card.rank === 1 ? pile.length === 0 : pile.length === card.rank - 1 && pile[0].suit === card.suit,
  );
  return index < 0 ? null : { zone: "foundation", index };
}

/** Cartas soltas: as das células e a do topo de cada coluna. */
function looseCards(state: FreecellState): Array<{ source: FreecellSource; card: Card }> {
  return [
    ...state.tableau.flatMap((column, index) =>
      column.length
        ? [{ source: { zone: "tableau" as const, index, cardIndex: column.length - 1 }, card: column[column.length - 1] }]
        : [],
    ),
    ...state.cells.flatMap((card, index) => (card ? [{ source: { zone: "cell" as const, index }, card }] : [])),
  ];
}

/**
 * Melhor destino para um toque na carta: fundação, uma coluna onde ela encaixe e só então os espaços
 * vazios. Uma carta sozinha prefere a célula, porque coluna vazia vale mais.
 */
export function findBestTarget(state: FreecellState, source: FreecellSource): FreecellTarget | null {
  const cards = getMovingCards(state, source);
  if (!cards.length) {
    return null;
  }
  if (cards.length === 1) {
    const foundation = foundationFor(state, cards[0]);
    if (foundation) {
      return foundation;
    }
  }

  const start = source.zone === "tableau" ? source.index + 1 : 0;
  const columns = state.tableau
    .map((_, step): FreecellTarget => ({ zone: "tableau", index: (start + step) % COLUMN_COUNT }))
    .filter((target) => canMove(state, source, target));
  const occupied = columns.find((target) => state.tableau[target.index].length);
  if (occupied) {
    return occupied;
  }

  if (source.zone === "tableau" && cards.length === 1) {
    const cell = state.cells.indexOf(null);
    if (cell >= 0) {
      return { zone: "cell", index: cell };
    }
  }
  // Trocar uma coluna inteira por outra vazia não muda nada.
  return source.zone === "tableau" && source.cardIndex === 0 ? null : (columns[0] ?? null);
}

/** Altura da fundação de um naipe (0 se ainda não tem o Ás). */
function foundationRank(state: FreecellState, suit: Card["suit"]) {
  return state.foundations.find((pile) => pile[0]?.suit === suit)?.length ?? 0;
}

/** Nenhuma carta que falta subir ainda precisaria desta numa coluna. */
function isSafe(state: FreecellState, card: Card) {
  if (card.rank <= 2) {
    return true;
  }
  const opposite = isRed(card.suit) ? (["spades", "clubs"] as const) : (["hearts", "diamonds"] as const);
  return opposite.every((suit) => foundationRank(state, suit) >= card.rank - 1);
}

/** Próxima carta que pode subir sem prejudicar ninguém, se houver. */
export function findSafeMove(state: FreecellState): FreecellMove | null {
  for (const { source, card } of looseCards(state)) {
    const target = foundationFor(state, card);
    if (target && isSafe(state, card)) {
      return { source, target };
    }
  }
  return null;
}

/** Próxima carta do final automático: a menor que couber em uma fundação. */
function findFoundationMove(state: FreecellState): FreecellMove | null {
  let best: { move: FreecellMove; rank: number } | null = null;
  for (const { source, card } of looseCards(state)) {
    const target = foundationFor(state, card);
    if (target && (!best || card.rank < best.rank)) {
      best = { move: { source, target }, rank: card.rank };
    }
  }
  return best?.move ?? null;
}

export function isWon(state: FreecellState) {
  return state.foundations.every((pile) => pile.length === 13);
}

/** Só com subidas para as fundações a partida já termina. */
export function canAutoComplete(state: FreecellState) {
  let current = state;
  while (!isWon(current)) {
    const move = findFoundationMove(current);
    const next = move && moveCards(current, move.source, move.target);
    if (!next) {
      return false;
    }
    current = next;
  }
  return current !== state;
}

/** Um passo automático (final da partida ou carta segura). Não conta como jogada. */
export function autoStep(state: FreecellState, safeMoves: boolean): FreecellState | null {
  const move = canAutoComplete(state) ? findFoundationMove(state) : safeMoves ? findSafeMove(state) : null;
  const next = move && moveCards(state, move.source, move.target);
  return next ? { ...next, moves: state.moves } : null;
}

/** Existe alguma jogada permitida? */
export function hasMoves(state: FreecellState) {
  if (state.cells.includes(null) || state.tableau.some((column) => !column.length)) {
    return true;
  }
  return looseCards(state).some(
    ({ source, card }) =>
      foundationFor(state, card) || state.tableau.some((_, index) => canMove(state, source, { zone: "tableau", index })),
  );
}

/** Confere se um estado salvo no navegador ainda tem as 52 cartas certas. */
export function isValidState(value: unknown): value is FreecellState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const state = value as FreecellState;
  if (
    !isValidDeal(state.deal) ||
    !Number.isFinite(state.moves) ||
    !Array.isArray(state.cells) ||
    state.cells.length !== CELL_COUNT ||
    !Array.isArray(state.foundations) ||
    state.foundations.length !== FOUNDATION_COUNT ||
    !state.foundations.every(Array.isArray) ||
    !Array.isArray(state.tableau) ||
    state.tableau.length !== COLUMN_COUNT ||
    !state.tableau.every(Array.isArray)
  ) {
    return false;
  }
  const cards = [...state.cells.filter(Boolean), ...state.foundations.flat(), ...state.tableau.flat()] as Card[];
  const deck = new Map(createDeck().map((card) => [card.id, card]));
  const ids = new Set(cards.map((card) => card?.id));
  return (
    cards.length === 52 &&
    ids.size === 52 &&
    cards.every((card) => {
      const original = deck.get(card?.id);
      return original?.suit === card.suit && original.rank === card.rank;
    })
  );
}
