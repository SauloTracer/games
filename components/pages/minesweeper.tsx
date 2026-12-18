import { MinesweeperGame } from "@/components/minesweeper/minesweeper-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function MinesweeperBody({ language }: { language: Language }) {
  return (
    <>
      <MinesweeperGame />
      <GameJsonLd game="minesweeper" language={language} />
    </>
  );
}
