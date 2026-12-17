import type { Card, CardSource, CardTarget, DrawCount, SolitaireState, Suit } from "@/components/solitaire/game/types";

/**
 * Regras da Paciência (Klondike). Funções puras: recebem um estado e devolvem um novo,
 * ou `null` quando a jogada não é permitida.
 */

export const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
export const TABLEAU_COLUMNS = 7;
export const FOUNDATION_COUNT = 4;

export function isRed(suit: Suit) {
  return suit === "hearts" || suit === "diamonds";
}

export function createDeck(): Card[] {
  return SUITS.flatMap((suit) =>
    Array.from({ length: 13 }, (_, index) => ({ id: `${suit}-${index + 1}`, suit, rank: index + 1, faceUp: false })),
  );
}

export function shuffle<T>(items: T[], random: () => number = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

/** Distribui 28 cartas em 7 colunas (1 a 7 cartas, só a de cima virada) e o resto vai para o monte. */
export function dealGame(drawCount: DrawCount, random: () => number = Math.random): SolitaireState {
  const deck = shuffle(createDeck(), random);
  const tableau: Card[][] = Array.from({ length: TABLEAU_COLUMNS }, () => []);
  let cursor = 0;
  for (let row = 0; row < TABLEAU_COLUMNS; row += 1) {
    for (let column = row; column < TABLEAU_COLUMNS; column += 1) {
      tableau[column].push({ ...deck[cursor], faceUp: column === row });
      cursor += 1;
    }
  }
  return {
    stock: deck.slice(cursor).map((card) => ({ ...card, faceUp: false })),
    waste: [],
    foundations: Array.from({ length: FOUNDATION_COUNT }, () => []),
    tableau,
    drawCount,
    moves: 0,
  };
}

/** Vira cartas do monte para o descarte; com o monte vazio, devolve o descarte para o monte. */
export function drawFromStock(state: SolitaireState): SolitaireState | null {
  if (!state.stock.length) {
    if (!state.waste.length) {
      return null;
    }
    return {
      ...state,
      stock: [...state.waste].reverse().map((card) => ({ ...card, faceUp: false })),
      waste: [],
      moves: state.moves + 1,
    };
  }

  const stock = [...state.stock];
  const waste = [...state.waste];
  for (let count = 0; count < state.drawCount && stock.length; count += 1) {
    const card = stock.pop() as Card;
    waste.push({ ...card, faceUp: true });
  }
  return { ...state, stock, waste, moves: state.moves + 1 };
}

/** Cartas que saem juntas a partir de uma origem (no tableau, da carta escolhida até o topo). */
export function getMovingCards(state: SolitaireState, source: CardSource): Card[] {
  if (source.zone === "waste") {
    const top = state.waste[state.waste.length - 1];
    return top ? [top] : [];
  }
  if (source.zone === "foundation") {
    const pile = state.foundations[source.index] ?? [];
    const top = pile[pile.length - 1];
    return top ? [top] : [];
  }
  const column = state.tableau[source.index] ?? [];
  const cards = column.slice(source.cardIndex);
  if (!cards.length || cards.some((card) => !card.faceUp)) {
    return [];
  }
  return cards;
}

export function canPlace(state: SolitaireState, cards: Card[], target: CardTarget) {
  const first = cards[0];
  if (!first) {
    return false;
  }

  if (target.zone === "foundation") {
    if (cards.length !== 1) {
      return false;
    }
    const pile = state.foundations[target.index] ?? [];
    const top = pile[pile.length - 1];
    return top ? top.suit === first.suit && first.rank === top.rank + 1 : first.rank === 1;
  }

  const column = state.tableau[target.index] ?? [];
  const top = column[column.length - 1];
  if (!top) {
    return first.rank === 13;
  }
  return top.faceUp && isRed(top.suit) !== isRed(first.suit) && first.rank === top.rank - 1;
}

function sameSpot(source: CardSource, target: CardTarget) {
  return source.zone === target.zone && "index" in source && source.index === target.index;
}

export function moveCards(state: SolitaireState, source: CardSource, target: CardTarget): SolitaireState | null {
  if (sameSpot(source, target)) {
    return null;
  }
  const cards = getMovingCards(state, source);
  if (!cards.length || !canPlace(state, cards, target)) {
    return null;
  }

  const next: SolitaireState = {
    ...state,
    waste: [...state.waste],
    foundations: state.foundations.map((pile) => [...pile]),
    tableau: state.tableau.map((column) => [...column]),
    moves: state.moves + 1,
  };

  if (source.zone === "waste") {
    next.waste.pop();
  } else if (source.zone === "foundation") {
    next.foundations[source.index].pop();
  } else {
    const column = next.tableau[source.index];
    column.splice(source.cardIndex);
    const newTop = column[column.length - 1];
    if (newTop && !newTop.faceUp) {
      column[column.length - 1] = { ...newTop, faceUp: true };
    }
  }

  if (target.zone === "foundation") {
    next.foundations[target.index].push(...cards);
  } else {
    next.tableau[target.index].push(...cards);
  }
  return next;
}

/**
 * Melhor destino para um toque na carta: fundação primeiro, depois uma coluna onde ela encaixe.
 * Rei só vai para coluna vazia se isso mudar algo (não sai de uma coluna onde já está sozinho no fundo).
 */
export function findBestTarget(state: SolitaireState, source: CardSource): CardTarget | null {
  const cards = getMovingCards(state, source);
  if (!cards.length) {
    return null;
  }

  if (cards.length === 1 && source.zone !== "foundation") {
    // Fundação do mesmo naipe primeiro; um Ás vai para a primeira vazia.
    const order = [...state.foundations.keys()].sort((a, b) => {
      const aMatch = state.foundations[a][0]?.suit === cards[0].suit ? 0 : 1;
      const bMatch = state.foundations[b][0]?.suit === cards[0].suit ? 0 : 1;
      return aMatch - bMatch || a - b;
    });
    for (const index of order) {
      const target: CardTarget = { zone: "foundation", index };
      if (canPlace(state, cards, target)) {
        return target;
      }
    }
  }

  const start = source.zone === "tableau" ? source.index + 1 : 0;
  let emptyTarget: CardTarget | null = null;
  for (let step = 0; step < TABLEAU_COLUMNS; step += 1) {
    const index = (start + step) % TABLEAU_COLUMNS;
    if (source.zone === "tableau" && index === source.index) {
      continue;
    }
    const target: CardTarget = { zone: "tableau", index };
    if (!canPlace(state, cards, target)) {
      continue;
    }
    if (state.tableau[index].length) {
      return target;
    }
    emptyTarget ??= target;
  }

  if (emptyTarget && !(source.zone === "tableau" && source.cardIndex === 0)) {
    return emptyTarget;
  }
  return null;
}

export type Hint = { kind: "move"; source: CardSource; target: CardTarget } | { kind: "draw" };

/** Procura uma jogada útil, na ordem em que um jogador cuidadoso olharia. */
export function findHint(state: SolitaireState): Hint | null {
  const tops: CardSource[] = state.tableau.flatMap((column, index) =>
    column.length ? [{ zone: "tableau" as const, index, cardIndex: column.length - 1 }] : [],
  );
  const waste: CardSource[] = state.waste.length ? [{ zone: "waste" }] : [];

  // 1. Qualquer carta que suba para a fundação.
  for (const source of [...tops, ...waste]) {
    const cards = getMovingCards(state, source);
    for (let index = 0; index < FOUNDATION_COUNT; index += 1) {
      const target: CardTarget = { zone: "foundation", index };
      if (canPlace(state, cards, target)) {
        return { kind: "move", source, target };
      }
    }
  }

  // 2. Mover uma pilha do tableau que revele uma carta virada ou libere uma coluna para um Rei.
  for (let column = 0; column < TABLEAU_COLUMNS; column += 1) {
    const cards = state.tableau[column];
    const firstUp = cards.findIndex((card) => card.faceUp);
    if (firstUp < 0) {
      continue;
    }
    if (firstUp === 0 && cards[0].rank === 13) {
      continue;
    }
    const source: CardSource = { zone: "tableau", index: column, cardIndex: firstUp };
    const moving = getMovingCards(state, source);
    for (let index = 0; index < TABLEAU_COLUMNS; index += 1) {
      const target: CardTarget = { zone: "tableau", index };
      if (index !== column && canPlace(state, moving, target)) {
        return { kind: "move", source, target };
      }
    }
  }

  // 3. A carta do descarte em alguma coluna.
  for (const source of waste) {
    const moving = getMovingCards(state, source);
    for (let index = 0; index < TABLEAU_COLUMNS; index += 1) {
      const target: CardTarget = { zone: "tableau", index };
      if (canPlace(state, moving, target)) {
        return { kind: "move", source, target };
      }
    }
  }

  // 4. Virar o monte.
  if (state.stock.length || state.waste.length > 1) {
    return { kind: "draw" };
  }
  return null;
}

export function isWon(state: SolitaireState) {
  return state.foundations.every((pile) => pile.length === 13);
}

/** Tudo virado e monte vazio: dá para terminar sozinho. */
export function canAutoComplete(state: SolitaireState) {
  return (
    !isWon(state) &&
    !state.stock.length &&
    !state.waste.length &&
    state.tableau.every((column) => column.every((card) => card.faceUp))
  );
}

/** Um passo do final automático: a menor carta disponível sobe para a fundação. */
export function autoCompleteStep(state: SolitaireState): SolitaireState | null {
  let best: { source: CardSource; target: CardTarget; rank: number } | null = null;
  for (let index = 0; index < TABLEAU_COLUMNS; index += 1) {
    const column = state.tableau[index];
    const top = column[column.length - 1];
    if (!top || (best && best.rank <= top.rank)) {
      continue;
    }
    const source: CardSource = { zone: "tableau", index, cardIndex: column.length - 1 };
    const target = findBestTarget(state, source);
    if (target?.zone === "foundation") {
      best = { source, target, rank: top.rank };
    }
  }
  return best ? moveCards(state, best.source, best.target) : null;
}

/** Confere se um estado salvo no navegador ainda tem as 52 cartas certas. */
export function isValidState(value: unknown): value is SolitaireState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const state = value as SolitaireState;
  if (
    !Array.isArray(state.stock) ||
    !Array.isArray(state.waste) ||
    !Array.isArray(state.foundations) ||
    state.foundations.length !== FOUNDATION_COUNT ||
    !Array.isArray(state.tableau) ||
    state.tableau.length !== TABLEAU_COLUMNS ||
    (state.drawCount !== 1 && state.drawCount !== 3)
  ) {
    return false;
  }
  const ids = new Set(
    [...state.stock, ...state.waste, ...state.foundations.flat(), ...state.tableau.flat()].map((card) => card?.id),
  );
  return ids.size === 52 && createDeck().every((card) => ids.has(card.id));
}
