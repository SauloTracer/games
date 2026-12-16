"use client";

import { SudokuGame } from "@/components/sudoku-game";
import { killerVariant } from "@/components/sudoku-variants/game/variants";

/** Killer Sudoku: o tabuleiro do Sudoku com gaiolas que somam um total, sem números iniciais. */
export function KillerSudokuGame() {
  return <SudokuGame variant={killerVariant} />;
}
