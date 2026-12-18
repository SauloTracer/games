import { CalcudokuGame } from "@/components/calcudoku/calcudoku-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function CalcudokuBody({ language }: { language: Language }) {
  return (
    <>
      <CalcudokuGame />
      <GameJsonLd game="calcudoku" language={language} />
    </>
  );
}
