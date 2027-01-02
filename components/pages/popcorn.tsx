import { PopcornGame } from "@/components/popcorn/popcorn-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function PopcornBody({ language }: { language: Language }) {
  return (
    <>
      <PopcornGame />
      <GameJsonLd game="popcorn" language={language} />
    </>
  );
}
