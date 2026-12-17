import { DiagonalSudokuGame } from "@/components/sudoku-variants/diagonal-sudoku-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function DiagonalSudokuBody({ language }: { language: Language }) {
  return (
    <>
      <DiagonalSudokuGame />
      <GameJsonLd game="sudoku-diagonal" language={language} />
    </>
  );
}
