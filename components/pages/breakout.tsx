import { BreakoutGame } from "@/components/breakout/breakout-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function BreakoutBody({ language }: { language: Language }) {
  return (
    <>
      <BreakoutGame />
      <GameJsonLd game="breakout" language={language} />
    </>
  );
}
