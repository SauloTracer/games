import type { Clue, Deduction, DeductionReason, Entity } from "@/components/logic-grid/game/types";

/**
 * Resolvedor por dedução, usado para gerar os problemas e para as dicas.
 *
 * O quadro é uma matriz simétrica entre todas as informações: 0 desconhecido, 1 mesma pessoa,
 * 2 pessoas diferentes. As regras só afirmam o que é certo, então completar o quadro prova que
 * a solução é única e que dá para chegar a ela sem chute.
 */
export type Shape = { size: number; categories: number };

export class Board {
  readonly shape: Shape;
  readonly count: number;
  readonly cells: Uint8Array;
  known = 0;

  constructor(shape: Shape, source?: Board) {
    this.shape = shape;
    const { size, categories } = shape;
    this.count = size * categories;
    if (source) {
      this.cells = source.cells.slice();
      this.known = source.known;
      return;
    }
    this.cells = new Uint8Array(this.count * this.count);
    for (let x = 0; x < this.count; x += 1) {
      for (let y = 0; y < this.count; y += 1) {
        if (Math.floor(x / size) === Math.floor(y / size)) {
          this.cells[x * this.count + y] = x === y ? 1 : 2;
        }
      }
    }
  }

  get(x: Entity, y: Entity) {
    return this.cells[x * this.count + y];
  }

  set(x: Entity, y: Entity, value: 1 | 2) {
    if (this.cells[x * this.count + y] === 0) this.known += 1;
    this.cells[x * this.count + y] = value;
    this.cells[y * this.count + x] = value;
  }

  get solved() {
    const { size, categories } = this.shape;
    return this.known === ((categories * (categories - 1)) / 2) * size * size;
  }
}

/** Recebe cada dedução; devolve true para parar a busca. */
type Emit = (deduction: Deduction) => boolean;

/** Uma passada por todas as regras, da mais simples à mais difícil. */
function scan(board: Board, clues: Clue[], allowClash: boolean, emit: Emit): boolean {
  const { size, categories } = board.shape;
  const count = board.count;

  const say = (x: Entity, y: Entity, value: 1 | 2, reason: DeductionReason) =>
    board.get(x, y) === 0 && emit({ x, y, value, reason });

  for (let x = 0; x < count; x += 1) {
    for (let category = 0; category < categories; category += 1) {
      const start = category * size;
      if (x >= start && x < start + size) continue;
      let match = -1;
      let open = -1;
      let openCount = 0;
      for (let y = start; y < start + size; y += 1) {
        const value = board.get(x, y);
        if (value === 1) match = y;
        if (value === 0) {
          open = y;
          openCount += 1;
        }
      }
      if (openCount === 0) continue;
      if (match !== -1) {
        for (let y = start; y < start + size; y += 1) {
          if (say(x, y, 2, { type: "taken" })) return true;
        }
      } else if (openCount === 1 && say(x, open, 1, { type: "single" })) {
        return true;
      }
    }
  }

  for (let index = 0; index < clues.length; index += 1) {
    if (scanClue(board, clues[index], (x, y, value) => say(x, y, value, { type: "clue", clue: index }))) return true;
  }

  for (let x = 0; x < count; x += 1) {
    for (let y = 0; y < count; y += 1) {
      if (x === y || board.get(x, y) !== 1) continue;
      for (let z = 0; z < count; z += 1) {
        const value = board.get(y, z);
        if (value !== 0 && say(x, z, value as 1 | 2, { type: "link", x, y })) return true;
      }
    }
  }

  if (allowClash) {
    for (let x = 0; x < count; x += 1) {
      for (let y = x + 1; y < count; y += 1) {
        if (board.get(x, y) !== 0) continue;
        for (let category = 0; category < categories; category += 1) {
          let shared = false;
          for (let z = category * size; z < (category + 1) * size && !shared; z += 1) {
            shared = board.get(x, z) !== 2 && board.get(y, z) !== 2;
          }
          if (!shared) {
            if (say(x, y, 2, { type: "clash", category })) return true;
            break;
          }
        }
      }
    }
  }

  return false;
}

type Say = (x: Entity, y: Entity, value: 1 | 2) => boolean;

function scanClue(board: Board, clue: Clue, say: Say): boolean {
  const { size, categories } = board.shape;
  const count = board.count;

  switch (clue.type) {
    case "yes":
      return say(clue.a, clue.b, 1);
    case "no":
      return say(clue.a, clue.b, 2);
    case "nor":
      return say(clue.a1, clue.b, 2) || say(clue.a2, clue.b, 2);
    case "diff":
      return say(clue.a, clue.b, 2) || say(clue.a, clue.c, 2) || say(clue.b, clue.c, 2);
    case "either":
      return either(board, clue.a, clue.b, clue.c, say);
    case "pair": {
      const { a1, a2, b1, b2 } = clue;
      if (either(board, a1, b1, b2, say) || either(board, a2, b1, b2, say)) return true;
      // b1 e b2 só podem ser de a1 ou a2.
      if (either(board, b1, a1, a2, say) || either(board, b2, a1, a2, say)) return true;
      return false;
    }
    case "less": {
      const { a, b, by } = clue;
      if (say(a, b, 2)) return true;
      const start = (categories - 1) * size;
      const can = (x: Entity, position: number) => position >= 0 && position < size && board.get(x, start + position) !== 2;
      for (let position = 0; position < size; position += 1) {
        let aFits = false;
        let bFits = false;
        for (let other = 0; other < size; other += 1) {
          if (by ? other === position + by : other > position) aFits = aFits || can(b, other);
          if (by ? other === position - by : other < position) bFits = bFits || can(a, other);
        }
        if (!aFits && say(a, start + position, 2)) return true;
        if (!bFits && say(b, start + position, 2)) return true;
      }
      return false;
    }
  }

  function either(state: Board, a: Entity, b: Entity, c: Entity, tell: Say) {
    if (tell(b, c, 2)) return true;
    if (state.get(a, b) === 2 && tell(a, c, 1)) return true;
    if (state.get(a, c) === 2 && tell(a, b, 1)) return true;
    if (state.get(a, b) === 1 && tell(a, c, 2)) return true;
    if (state.get(a, c) === 1 && tell(a, b, 2)) return true;
    for (let x = 0; x < count; x += 1) {
      if (state.get(x, b) === 2 && state.get(x, c) === 2 && tell(a, x, 2)) return true;
    }
    return false;
  }
}

/** Preenche o quadro com tudo o que dá para deduzir. */
export function propagate(board: Board, clues: Clue[], allowClash: boolean) {
  let before = -1;
  while (board.known !== before && !board.solved) {
    before = board.known;
    scan(board, clues, allowClash, ({ x, y, value }) => {
      board.set(x, y, value);
      return false;
    });
  }
  return board;
}

/** Próximo passo a partir do quadro atual, com o motivo (para a ajuda ao jogador). */
export function nextDeduction(board: Board, clues: Clue[]): Deduction | null {
  let found: Deduction | null = null;
  scan(board, clues, true, (deduction) => {
    found = deduction;
    return true;
  });
  return found;
}
