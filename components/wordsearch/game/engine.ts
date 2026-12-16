import type {
  CellPosition,
  PlacedWord,
  WordsearchDifficulty,
  WordsearchPuzzle,
  WordsearchThemeId,
} from "@/components/wordsearch/game/types";

type Direction = [number, number];

const RIGHT: Direction = [0, 1];
const DOWN: Direction = [1, 0];
const DOWN_RIGHT: Direction = [1, 1];
const UP_RIGHT: Direction = [-1, 1];
const LEFT: Direction = [0, -1];
const UP: Direction = [-1, 0];
const UP_LEFT: Direction = [-1, -1];
const DOWN_LEFT: Direction = [1, -1];

/**
 * Fácil: só para a direita e para baixo. Médio: entram as diagonais no sentido de leitura.
 * Difícil: as 8 direções, inclusive palavras de trás para frente.
 */
export const DIFFICULTY_CONFIG: Record<
  WordsearchDifficulty,
  { size: number; wordCount: number; directions: Direction[] }
> = {
  easy: { size: 10, wordCount: 8, directions: [RIGHT, DOWN] },
  medium: { size: 12, wordCount: 10, directions: [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT] },
  hard: {
    size: 14,
    wordCount: 12,
    directions: [RIGHT, DOWN, DOWN_RIGHT, UP_RIGHT, LEFT, UP, UP_LEFT, DOWN_LEFT],
  },
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MIN_WORD_LENGTH = 3;
const ATTEMPTS_PER_WORD = 300;
const ATTEMPTS_PER_PUZZLE = 20;

/** "Maçã" → "MACA"; "Coração" → "CORACAO"; "Año" → "ANO". */
export function normalizeWord(word: string) {
  return word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function tryPlace(grid: (string | null)[][], letters: string, directions: Direction[], random: () => number) {
  const size = grid.length;
  for (let attempt = 0; attempt < ATTEMPTS_PER_WORD; attempt += 1) {
    const [dr, dc] = directions[Math.floor(random() * directions.length)];
    const row = Math.floor(random() * size);
    const col = Math.floor(random() * size);
    const endRow = row + dr * (letters.length - 1);
    const endCol = col + dc * (letters.length - 1);
    if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) {
      continue;
    }
    let fits = true;
    for (let index = 0; index < letters.length; index += 1) {
      const current = grid[row + dr * index][col + dc * index];
      if (current !== null && current !== letters[index]) {
        fits = false;
        break;
      }
    }
    if (!fits) {
      continue;
    }
    for (let index = 0; index < letters.length; index += 1) {
      grid[row + dr * index][col + dc * index] = letters[index];
    }
    return { start: { row, col }, dr, dc };
  }
  return null;
}

/**
 * Monta uma grade com `wordCount` palavras do tema. As palavras podem se cruzar quando a
 * letra coincide. As casas vazias recebem letras sorteadas, metade delas tiradas das
 * próprias palavras, para a grade não denunciar onde estão as respostas.
 */
export function createPuzzle(
  wordPool: string[],
  difficulty: WordsearchDifficulty,
  theme: WordsearchThemeId,
  random: () => number = Math.random,
): WordsearchPuzzle {
  const { size, wordCount, directions } = DIFFICULTY_CONFIG[difficulty];
  const candidates = Array.from(new Set(wordPool))
    .map((label) => ({ label, letters: normalizeWord(label) }))
    .filter(({ letters }) => letters.length >= MIN_WORD_LENGTH && letters.length <= size);

  let best: { grid: (string | null)[][]; words: PlacedWord[] } | null = null;

  for (let attempt = 0; attempt < ATTEMPTS_PER_PUZZLE; attempt += 1) {
    const grid: (string | null)[][] = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
    const words: PlacedWord[] = [];
    const usedLetters = new Set<string>();
    // Palavras longas primeiro: é mais fácil encaixar as curtas no que sobra.
    const picked = shuffle(candidates, random).slice(0, wordCount + 4);
    picked.sort((a, b) => b.letters.length - a.letters.length);

    for (const candidate of picked) {
      if (words.length >= wordCount) {
        break;
      }
      // Evita "PERA" e "PERAS", ou uma palavra escondida dentro de outra.
      if ([...usedLetters].some((used) => used.includes(candidate.letters) || candidate.letters.includes(used))) {
        continue;
      }
      const placement = tryPlace(grid, candidate.letters, directions, random);
      if (placement) {
        words.push({ label: candidate.label, letters: candidate.letters, ...placement });
        usedLetters.add(candidate.letters);
      }
    }

    if (!best || words.length > best.words.length) {
      best = { grid, words };
    }
    if (words.length >= wordCount) {
      break;
    }
  }

  const { grid, words } = best!;
  const wordLetters = words.map((word) => word.letters).join("") || ALPHABET;
  const filled = grid.map((row) =>
    row.map((cell) => {
      if (cell) {
        return cell;
      }
      const source = random() < 0.5 ? wordLetters : ALPHABET;
      return source[Math.floor(random() * source.length)];
    }),
  );

  return {
    size,
    grid: filled,
    words: words.sort((a, b) => a.label.localeCompare(b.label)),
    theme,
  };
}

/**
 * Casas entre `start` e `end`, se estiverem na mesma linha, coluna ou diagonal.
 * Fora disso devolve só a casa inicial (a seleção ainda não forma uma reta).
 */
export function cellsBetween(start: CellPosition, end: CellPosition): CellPosition[] {
  const rowDelta = end.row - start.row;
  const colDelta = end.col - start.col;
  const aligned = rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta);
  if (!aligned) {
    return [start];
  }
  const length = Math.max(Math.abs(rowDelta), Math.abs(colDelta));
  const dr = Math.sign(rowDelta);
  const dc = Math.sign(colDelta);
  return Array.from({ length: length + 1 }, (_, index) => ({ row: start.row + dr * index, col: start.col + dc * index }));
}

/**
 * Ajusta o fim da seleção para a reta mais próxima (horizontal, vertical ou diagonal),
 * para o arraste não "perder" a palavra quando o dedo sai um pouco da linha.
 */
export function snapToLine(start: CellPosition, end: CellPosition): CellPosition {
  const rowDelta = end.row - start.row;
  const colDelta = end.col - start.col;
  const absRow = Math.abs(rowDelta);
  const absCol = Math.abs(colDelta);
  if (absRow === 0 || absCol === 0 || absRow === absCol) {
    return end;
  }
  if (absRow > absCol * 2) {
    return { row: end.row, col: start.col };
  }
  if (absCol > absRow * 2) {
    return { row: start.row, col: end.col };
  }
  const length = Math.min(absRow, absCol);
  return { row: start.row + Math.sign(rowDelta) * length, col: start.col + Math.sign(colDelta) * length };
}

export function wordCells(word: PlacedWord): CellPosition[] {
  return Array.from({ length: word.letters.length }, (_, index) => ({
    row: word.start.row + word.dr * index,
    col: word.start.col + word.dc * index,
  }));
}

/** Procura, entre as palavras ainda não achadas, uma que bata com as casas selecionadas (nos dois sentidos). */
export function matchSelection(
  puzzle: WordsearchPuzzle,
  cells: CellPosition[],
  found: ReadonlySet<string>,
): PlacedWord | null {
  if (cells.length < MIN_WORD_LENGTH) {
    return null;
  }
  const text = cells.map(({ row, col }) => puzzle.grid[row][col]).join("");
  const reversed = [...text].reverse().join("");
  return (
    puzzle.words.find((word) => !found.has(word.letters) && (word.letters === text || word.letters === reversed)) ?? null
  );
}

export function cellKey({ row, col }: CellPosition) {
  return `${row}:${col}`;
}
