import { NextResponse } from "next/server";
import diagonalEasy from "@/components/sudoku-variants/data/diagonal-easy.json";
import diagonalExpert from "@/components/sudoku-variants/data/diagonal-expert.json";
import diagonalHard from "@/components/sudoku-variants/data/diagonal-hard.json";
import diagonalMedium from "@/components/sudoku-variants/data/diagonal-medium.json";
import killerEasy from "@/components/sudoku-variants/data/killer-easy.json";
import killerExpert from "@/components/sudoku-variants/data/killer-expert.json";
import killerHard from "@/components/sudoku-variants/data/killer-hard.json";
import killerMedium from "@/components/sudoku-variants/data/killer-medium.json";
import type { OfflinePuzzles } from "@/lib/offline-puzzles";
import { samplePuzzles } from "@/lib/sudoku-data";

export const dynamic = "force-static";

const SUDOKUS_PER_DIFFICULTY = 150;

export function GET() {
  const puzzles: OfflinePuzzles = {
    sudoku: samplePuzzles(SUDOKUS_PER_DIFFICULTY),
    variants: {
      "killer-easy": killerEasy,
      "killer-medium": killerMedium,
      "killer-hard": killerHard,
      "killer-expert": killerExpert,
      "diagonal-easy": diagonalEasy,
      "diagonal-medium": diagonalMedium,
      "diagonal-hard": diagonalHard,
      "diagonal-expert": diagonalExpert,
    },
  };
  return NextResponse.json(puzzles);
}
