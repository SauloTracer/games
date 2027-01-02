import { ClefGame } from "@/components/clef/clef-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function ClefBody({ language }: { language: Language }) {
  return (
    <>
      <ClefGame />
      <GameJsonLd game="clef" language={language} />
    </>
  );
}
