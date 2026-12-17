import { loadVariantPuzzle } from "@/components/sudoku-variants/services/puzzles";
import type { SudokuVariantConfig } from "@/components/sudoku-variants/game/types";

export const diagonalVariant: SudokuVariantConfig = {
  id: "diagonal",
  ns: "diagonalSudoku",
  path: "/sudoku-diagonal",
  storageKey: "sudoku-diagonal-save",
  articleSlug: "historia-do-sudoku-diagonal",
  rulesFor: () => ({ diagonals: true }),
  loadPuzzle: (difficulty, index) => loadVariantPuzzle("diagonal", difficulty, index),
};

export const killerVariant: SudokuVariantConfig = {
  id: "killer",
  ns: "killerSudoku",
  path: "/killer-sudoku",
  storageKey: "sudoku-killer-save",
  articleSlug: "historia-do-killer-sudoku",
  rulesFor: ({ cages }) => ({ cages: cages ?? [] }),
  loadPuzzle: (difficulty, index) => loadVariantPuzzle("killer", difficulty, index),
};
