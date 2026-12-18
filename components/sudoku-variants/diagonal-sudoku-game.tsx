"use client";

import { SudokuGame } from "@/components/sudoku-game";
import { diagonalVariant } from "@/components/sudoku-variants/game/variants";

/** Sudoku Diagonal (Sudoku X): as duas diagonais também precisam ter os números de 1 a 9. */
export function DiagonalSudokuGame() {
  return <SudokuGame variant={diagonalVariant} />;
}
