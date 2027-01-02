export type LogicGridScreen = "menu" | "settings" | "playing" | "victory";

export type LogicGridLevel = "easy" | "medium" | "hard";

/** Marca do jogador numa casa: 0 vazia, 1 sim (✓), 2 não (X). */
export type Mark = 0 | 1 | 2;

/**
 * Uma informação do problema (pessoa, destino, horário...), numerada em sequência:
 * categoria * itens por categoria + posição na categoria.
 */
export type Entity = number;

/**
 * Dicas. `a`, `b`... são informações de categorias diferentes, salvo quando dito o contrário.
 * - yes / no: a e b são (ou não são) da mesma pessoa.
 * - nor: nem a1 nem a2 combinam com b.
 * - either: a combina com exatamente uma entre b e c.
 * - diff: a, b e c são de três pessoas diferentes.
 * - less: na categoria ordenada, a vem antes de b (exatamente `by` posições, se informado).
 *   `flip` só muda a redação: fala de b em relação a a.
 * - pair: entre a1 e a2 (mesma categoria), uma combina com b1 e a outra com b2.
 */
export type Clue =
  | { type: "yes"; a: Entity; b: Entity }
  | { type: "no"; a: Entity; b: Entity }
  | { type: "nor"; a1: Entity; a2: Entity; b: Entity }
  | { type: "either"; a: Entity; b: Entity; c: Entity }
  | { type: "diff"; a: Entity; b: Entity; c: Entity }
  | { type: "less"; a: Entity; b: Entity; by?: 1 | 2; flip: boolean }
  | { type: "pair"; a1: Entity; a2: Entity; b1: Entity; b2: Entity };

export type LogicGridPuzzle = {
  level: LogicGridLevel;
  seed: number;
  daily: string | null;
  /** Itens por categoria. */
  size: number;
  /** Número de categorias; a primeira é a das pessoas e a última, a ordenada. */
  categories: number;
  theme: number;
  /** Para cada categoria do problema: -1 para as pessoas ou o índice no tema. */
  themeCategories: number[];
  /** Para cada categoria, quais itens do tema (ou da lista de nomes) entraram. */
  items: number[][];
  /** solution[categoria][item] = pessoa a quem o item pertence. */
  solution: number[][];
  clues: Clue[];
};

export type DeductionReason =
  | { type: "clue"; clue: number }
  /** O item já tem par nesta categoria, então os outros são "não". */
  | { type: "taken" }
  /** Só restou uma opção. */
  | { type: "single" }
  /** x e y são da mesma pessoa; o que vale para um vale para o outro. */
  | { type: "link"; x: Entity; y: Entity }
  /** Não há item da categoria que sirva para os dois ao mesmo tempo. */
  | { type: "clash"; category: number };

export type Deduction = { x: Entity; y: Entity; value: 1 | 2; reason: DeductionReason };

export type LogicGridSettings = {
  level: LogicGridLevel;
  soundEnabled: boolean;
  /** Ao marcar ✓, preenche com X o resto da linha e da coluna. */
  autoCross: boolean;
  showMistakes: boolean;
};

export type LogicGridRecord = { bestTimeSeconds: number | null; solved: number };

export type LogicGridResult = { level: LogicGridLevel; elapsedSeconds: number; daily: string | null };

/** Partida em andamento guardada no navegador. */
export type LogicGridSave = {
  /** Versão do gerador: se ele mudar, a mesma semente dá outro problema. */
  version: number;
  level: LogicGridLevel;
  seed: number;
  daily: string | null;
  marks: Mark[];
  usedClues: number[];
  elapsedSeconds: number;
  hintsUsed: number;
};
