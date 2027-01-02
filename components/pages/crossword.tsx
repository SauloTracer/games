import { CrosswordGame } from "@/components/crossword/crossword-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function CrosswordBody({ language }: { language: Language }) {
  return (
    <>
      <CrosswordGame />
      <GameJsonLd game="crossword" language={language} />
    </>
  );
}
