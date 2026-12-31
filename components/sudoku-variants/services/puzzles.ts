import { loadOfflinePuzzles } from "@/lib/offline-puzzles";
import type { SudokuCage } from "@/lib/sudoku";
import type { Difficulty } from "@/lib/types";
import type { SudokuVariantId, VariantPuzzle } from "@/components/sudoku-variants/game/types";

type DiagonalEntry = [string, string];
type KillerEntry = [string, string, string];

/**
 * Os puzzles ficam em components/sudoku-variants/data (gerados por scripts/build-sudoku-variants.mjs).
 * Cada arquivo vira um pedaço separado do bundle e só é baixado quando a dificuldade é escolhida.
 */
async function loadSet(id: SudokuVariantId, difficulty: Difficulty): Promise<Array<DiagonalEntry | KillerEntry>> {
  try {
    const data = await import(`../data/${id}-${difficulty}.json`);
    return (data.default ?? data) as Array<DiagonalEntry | KillerEntry>;
  } catch {
    // Sem internet: o aplicativo instalado tem o mesmo conjunto guardado.
    const saved = await loadOfflinePuzzles();
    return saved.variants[`${id}-${difficulty}`] as Array<DiagonalEntry | KillerEntry>;
  }
}

/** "11:0,1;7:2,11" → [{ sum: 11, cells: [[0,0],[0,1]] }, { sum: 7, cells: [[0,2],[1,2]] }] */
export function parseCages(encoded: string): SudokuCage[] {
  return encoded.split(";").map((part) => {
    const [sum, cells] = part.split(":");
    return {
      sum: Number(sum),
      cells: cells.split(",").map((value) => {
        const index = Number(value);
        return [Math.floor(index / 9), index % 9] as [number, number];
      }),
    };
  });
}

export async function loadVariantPuzzle(
  id: SudokuVariantId,
  difficulty: Difficulty,
  index?: number,
): Promise<VariantPuzzle | null> {
  const set = await loadSet(id, difficulty);
  if (!set.length) {
    return null;
  }
  const chosen = index ?? Math.floor(Math.random() * set.length);
  const entry = set[chosen];
  if (!entry) {
    return null;
  }
  return {
    index: chosen,
    puzzle: entry[0],
    solution: entry[1],
    cages: entry.length > 2 ? parseCages((entry as KillerEntry)[2]) : undefined,
  };
}
