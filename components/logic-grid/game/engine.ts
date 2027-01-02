import { Board, nextDeduction, propagate } from "@/components/logic-grid/game/solver";
import { PEOPLE, THEMES } from "@/components/logic-grid/game/themes";
import type { Clue, Deduction, Entity, LogicGridLevel, LogicGridPuzzle, Mark } from "@/components/logic-grid/game/types";

/** Aumente ao mudar o gerador ou os temas: partidas guardadas de outra versão são descartadas. */
export const GENERATOR_VERSION = 1;

export const LOGIC_GRID_LEVELS: LogicGridLevel[] = ["easy", "medium", "hard"];

type LevelConfig = {
  size: number;
  categories: number;
  /** Se a solução pode exigir cruzar duas categorias para eliminar uma casa. */
  allowClash: boolean;
  /** Máximo de dicas que entregam um ✓ direto. */
  maxYes: number;
  clues: [min: number, max: number];
  weights: Partial<Record<Clue["type"], number>>;
};

const LEVELS: Record<LogicGridLevel, LevelConfig> = {
  easy: { size: 4, categories: 3, allowClash: false, maxYes: 2, clues: [5, 7], weights: { yes: 2, no: 3, nor: 2, either: 3, less: 4, diff: 1 } },
  medium: { size: 4, categories: 4, allowClash: true, maxYes: 1, clues: [7, 9], weights: { yes: 1, no: 2, nor: 2, either: 3, less: 5, diff: 2, pair: 2 } },
  hard: { size: 5, categories: 4, allowClash: true, maxYes: 0, clues: [9, 13], weights: { no: 1, nor: 2, either: 3, less: 5, diff: 3, pair: 4 } },
};

export function levelShape(level: LogicGridLevel) {
  const { size, categories } = LEVELS[level];
  return { size, categories };
}

/** Gerador pseudoaleatório pequeno e determinístico (mulberry32). */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

/** "2027-01-02" → semente estável para o desafio do dia. */
export function seedFromDate(date: string) {
  let hash = 2166136261;
  for (const char of `logic-grid:${date}`) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function todayKey(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function generatePuzzle(level: LogicGridLevel, seed: number, daily: string | null = null): LogicGridPuzzle {
  const config = LEVELS[level];
  const { size, categories } = config;
  const random = createRandom(seed);
  const int = (limit: number) => Math.floor(random() * limit);
  const shuffle = <T>(list: T[]) => {
    const copy = [...list];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const other = int(index + 1);
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  };
  const range = (length: number) => Array.from({ length }, (_, index) => index);
  const pick = (length: number) => shuffle(range(length)).slice(0, size).sort((a, b) => a - b);

  const theme = int(THEMES.length);
  const text = THEMES[theme].pt;
  // Com três categorias, entra só um dos dois grupos do tema.
  const groups = categories === 3 ? [int(2)] : [0, 1];
  const themeCategories = [-1, ...groups, 2];
  const firstOrdered = int(text.ordered.items.length - size + 1);
  const items = themeCategories.map((category) => {
    if (category === -1) return pick(PEOPLE.length);
    if (category === 2) return range(size).map((index) => firstOrdered + index);
    return pick(text.groups[category].items.length);
  });

  const solution = themeCategories.map((category) => (category === -1 ? range(size) : shuffle(range(size))));
  const ownerOf = (entity: Entity) => solution[Math.floor(entity / size)][entity % size];
  const same = (x: Entity, y: Entity) => ownerOf(x) === ownerOf(y);
  const categoryOf = (entity: Entity) => Math.floor(entity / size);
  const orderedOf = (entity: Entity) => solution[categories - 1].indexOf(ownerOf(entity));

  const total = size * categories;
  const anyEntity = () => int(total);

  /** Sorteia uma dica verdadeira do tipo pedido, ou null se o sorteio não serviu. */
  const draw = (type: Clue["type"]): Clue | null => {
    // As pessoas vêm primeiro na frase, e a categoria ordenada, por último.
    const [a, b] = [anyEntity(), anyEntity()].sort((x, y) => x - y);
    const c = anyEntity();
    switch (type) {
      case "yes":
        return categoryOf(a) !== categoryOf(b) && same(a, b) ? { type, a, b } : null;
      case "no":
        return categoryOf(a) !== categoryOf(b) && !same(a, b) ? { type, a, b } : null;
      case "nor":
        return a !== b && categoryOf(c) > categoryOf(b) && !same(a, c) && !same(b, c) ? { type, a1: a, a2: b, b: c } : null;
      case "either": {
        // a combina com b ou com outro item (c) da mesma categoria.
        if (categoryOf(a) === categoryOf(b) || categoryOf(b) !== categoryOf(c) || b === c) return null;
        if (!same(a, b) && !same(a, c)) return null;
        return { type, a, b: Math.min(b, c), c: Math.max(b, c) };
      }
      case "diff": {
        const people = new Set([ownerOf(a), ownerOf(b), ownerOf(c)]);
        const kinds = new Set([categoryOf(a), categoryOf(b), categoryOf(c)]);
        if (people.size < 3 || kinds.size < 3) return null;
        const [x, y, z] = [a, b, c].sort((left, right) => left - right);
        return { type, a: x, b: y, c: z };
      }
      case "less": {
        if (categoryOf(b) === categories - 1 || same(a, b)) return null;
        const gap = orderedOf(b) - orderedOf(a);
        const [low, high] = gap > 0 ? [a, b] : [b, a];
        const distance = Math.abs(gap);
        const exact = distance <= 2 && random() < 0.5;
        return { type, a: low, b: high, flip: random() < 0.5, ...(exact ? { by: distance as 1 | 2 } : {}) };
      }
      case "pair": {
        if (a === b || categoryOf(a) !== categoryOf(b) || categoryOf(c) === categoryOf(a)) return null;
        const b1 = range(total).filter((entity) => same(entity, a) && categoryOf(entity) > categoryOf(a));
        const b2 = range(total).filter((entity) => same(entity, b) && categoryOf(entity) > categoryOf(a));
        if (!b1.length) return null;
        const [x, y] = [b1[int(b1.length)], b2[int(b2.length)]];
        return { type, a1: a, a2: b, b1: Math.min(x, y), b2: Math.max(x, y) };
      }
    }
  };

  const bag = Object.entries(config.weights).flatMap(([type, weight]) =>
    Array.from({ length: weight }, () => type as Clue["type"]),
  );
  const shape = { size, categories };
  const solves = (clues: Clue[]) => propagate(new Board(shape), clues, config.allowClash).solved;

  let best: Clue[] | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 40 && bestDistance > 0; attempt += 1) {
    const clues: Clue[] = [];
    let board = new Board(shape);
    let yes = 0;
    for (let tries = 0; tries < 3000 && !board.solved; tries += 1) {
      // Insiste no tipo sorteado: alguns acertam muito mais que outros, e isso distorceria os pesos.
      const type = bag[int(bag.length)];
      let clue = draw(type);
      for (let retry = 0; retry < 80 && !clue; retry += 1) clue = draw(type);
      if (!clue || (clue.type === "yes" && yes >= config.maxYes)) continue;
      const next = propagate(new Board(shape, board), [...clues, clue], config.allowClash);
      // Só entra dica que ensina alguma coisa nova.
      if (next.known === board.known) continue;
      if (clue.type === "yes") yes += 1;
      clues.push(clue);
      board = next;
    }
    if (!board.solved) continue;

    // Tira as dicas que sobraram; as mais diretas são as primeiras candidatas.
    const order = shuffle(clues).sort((x, y) => Number(y.type === "yes") - Number(x.type === "yes"));
    let kept = order;
    for (const clue of order) {
      const without = kept.filter((other) => other !== clue);
      if (solves(without)) kept = without;
    }

    const [min, max] = config.clues;
    const variety = new Set(kept.map((clue) => clue.type)).size;
    const distance = Math.max(0, min - kept.length, kept.length - max) + Math.max(0, 3 - variety);
    if (distance < bestDistance) {
      best = shuffle(kept);
      bestDistance = distance;
    }
  }

  return {
    level,
    seed,
    daily,
    size,
    categories,
    theme,
    themeCategories,
    items,
    solution,
    // Na prática sempre há resultado: basta um sorteio resolvido em 40 tentativas.
    clues: best ?? [],
  };
}

// ---------------------------------------------------------------------------
// Marcas do jogador
// ---------------------------------------------------------------------------

/** As marcas ficam em um vetor: cada par de categorias (i < j) ocupa size × size casas. */
export function categoryPairs(categories: number) {
  const pairs: [number, number][] = [];
  for (let i = 0; i < categories; i += 1) {
    for (let j = i + 1; j < categories; j += 1) pairs.push([i, j]);
  }
  return pairs;
}

export function markCount(size: number, categories: number) {
  return ((categories * (categories - 1)) / 2) * size * size;
}

export function cellIndex(puzzle: Pick<LogicGridPuzzle, "size" | "categories">, x: Entity, y: Entity) {
  const { size, categories } = puzzle;
  const [low, high] = x < y ? [x, y] : [y, x];
  const i = Math.floor(low / size);
  const j = Math.floor(high / size);
  // Pares anteriores: (0,*), (1,*)... até i, e depois j dentro do grupo de i.
  const pair = i * categories - (i * (i + 1)) / 2 + (j - i - 1);
  return pair * size * size + (low % size) * size + (high % size);
}

/** Todas as casas da tabela, com as duas informações que cada uma cruza. */
export function allCells(puzzle: LogicGridPuzzle) {
  const cells: { x: Entity; y: Entity; index: number }[] = [];
  for (const [i, j] of categoryPairs(puzzle.categories)) {
    for (let row = 0; row < puzzle.size; row += 1) {
      for (let col = 0; col < puzzle.size; col += 1) {
        const x = i * puzzle.size + row;
        const y = j * puzzle.size + col;
        cells.push({ x, y, index: cellIndex(puzzle, x, y) });
      }
    }
  }
  return cells;
}

export function emptyMarks(puzzle: LogicGridPuzzle): Mark[] {
  return new Array<Mark>(markCount(puzzle.size, puzzle.categories)).fill(0);
}

export function isSamePerson(puzzle: LogicGridPuzzle, x: Entity, y: Entity) {
  const { size, solution } = puzzle;
  return solution[Math.floor(x / size)][x % size] === solution[Math.floor(y / size)][y % size];
}

/** Casas da mesma linha e coluna dentro do bloco. */
function neighbours(size: number, index: number) {
  const block = Math.floor(index / (size * size)) * size * size;
  const row = Math.floor((index - block) / size);
  const col = (index - block) % size;
  const list: number[] = [];
  for (let step = 0; step < size; step += 1) {
    if (step !== col) list.push(block + row * size + step);
    if (step !== row) list.push(block + step * size + col);
  }
  return list;
}

/** O que aparece na tabela: as marcas do jogador mais os X automáticos em volta de cada ✓. */
export function visibleMarks(size: number, marks: Mark[], autoCross: boolean): Mark[] {
  if (!autoCross) return marks;
  const shown = [...marks];
  marks.forEach((mark, index) => {
    if (mark !== 1) return;
    for (const other of neighbours(size, index)) {
      if (shown[other] === 0) shown[other] = 2;
    }
  });
  return shown;
}

/** Muda uma casa. Um ✓ novo tira os outros ✓ da linha e da coluna, que não podem conviver com ele. */
export function setMark(size: number, marks: Mark[], index: number, value: Mark): Mark[] {
  const next = [...marks];
  next[index] = value;
  if (value === 1) {
    for (const other of neighbours(size, index)) {
      if (next[other] === 1) next[other] = 0;
    }
  }
  return next;
}

export function wrongCells(puzzle: LogicGridPuzzle, marks: Mark[]) {
  return allCells(puzzle)
    .filter(({ x, y, index }) => marks[index] !== 0 && (marks[index] === 1) !== isSamePerson(puzzle, x, y))
    .map(({ index }) => index);
}

export function solvedMarks(puzzle: LogicGridPuzzle): Mark[] {
  const marks = emptyMarks(puzzle);
  for (const { x, y, index } of allCells(puzzle)) marks[index] = isSamePerson(puzzle, x, y) ? 1 : 2;
  return marks;
}

/**
 * O problema está resolvido quando não há ✓ errado e os ✓ ligam cada pessoa a todas as suas
 * informações, mesmo que indiretamente. Não é preciso preencher a tabela inteira.
 */
export function isSolved(puzzle: LogicGridPuzzle, marks: Mark[]) {
  const total = puzzle.size * puzzle.categories;
  const parent = Array.from({ length: total }, (_, index) => index);
  const root = (entity: number): number => (parent[entity] === entity ? entity : root(parent[entity]));
  for (const { x, y, index } of allCells(puzzle)) {
    if (marks[index] !== 1) continue;
    if (!isSamePerson(puzzle, x, y)) return false;
    parent[root(x)] = root(y);
  }
  // Sem ✓ errado, sobrar um grupo por pessoa significa que tudo está ligado.
  return new Set(parent.map((_, index) => root(index))).size === puzzle.size;
}

export type Hint = { kind: "fix"; x: Entity; y: Entity; value: 1 | 2 } | ({ kind: "deduction" } & Deduction);

/** Ajuda: aponta uma marca errada ou o próximo passo que dá para deduzir do que já está na tabela. */
export function findHint(puzzle: LogicGridPuzzle, marks: Mark[], shown: Mark[]): Hint | null {
  const cells = allCells(puzzle);
  const wrong = cells
    .filter(({ x, y, index }) => marks[index] !== 0 && (marks[index] === 1) !== isSamePerson(puzzle, x, y))
    .sort((a, b) => marks[a.index] - marks[b.index])[0];
  if (wrong) {
    return { kind: "fix", x: wrong.x, y: wrong.y, value: isSamePerson(puzzle, wrong.x, wrong.y) ? 1 : 2 };
  }
  const board = new Board({ size: puzzle.size, categories: puzzle.categories });
  for (const { x, y, index } of cells) {
    const mark = shown[index];
    if (mark !== 0) board.set(x, y, mark);
  }
  const deduction = nextDeduction(board, puzzle.clues);
  return deduction ? { kind: "deduction", ...deduction } : null;
}
