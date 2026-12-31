import type { SudokuVariantId } from "@/components/sudoku-variants/game/types";
import type { Difficulty } from "@/lib/types";

/** Sudokus que o aplicativo instalado guarda para jogar sem internet (ver pwa/sw.js). */
export const OFFLINE_PUZZLES_PATH = "/offline/puzzles.json";

export type OfflinePuzzles = {
  sudoku: Record<Difficulty, Array<[string, number]>>;
  variants: Record<`${SudokuVariantId}-${Difficulty}`, string[][]>;
};

export async function loadOfflinePuzzles(): Promise<OfflinePuzzles> {
  const response = await fetch(OFFLINE_PUZZLES_PATH);
  if (!response.ok) {
    throw new Error(`Offline puzzles: ${response.status}`);
  }
  return (await response.json()) as OfflinePuzzles;
}
