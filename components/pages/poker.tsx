import { PokerGame } from "@/components/poker/poker-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function PokerBody({ language }: { language: Language }) {
  return (
    <>
      <PokerGame />
      <GameJsonLd game="poker" language={language} />
    </>
  );
}
