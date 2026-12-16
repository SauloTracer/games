import { SolitaireGame } from "@/components/solitaire/solitaire-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function SolitaireBody({ language }: { language: Language }) {
  return (
    <>
      <SolitaireGame />
      <GameJsonLd game="solitaire" language={language} />
    </>
  );
}
