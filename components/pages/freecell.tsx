import { FreecellGame } from "@/components/freecell/freecell-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function FreecellBody({ language }: { language: Language }) {
  return (
    <>
      <FreecellGame />
      <GameJsonLd game="freecell" language={language} />
    </>
  );
}
