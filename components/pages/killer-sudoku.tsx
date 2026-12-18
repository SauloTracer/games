import { KillerSudokuGame } from "@/components/sudoku-variants/killer-sudoku-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function KillerSudokuBody({ language }: { language: Language }) {
  return (
    <>
      <KillerSudokuGame />
      <GameJsonLd game="killer-sudoku" language={language} />
    </>
  );
}
