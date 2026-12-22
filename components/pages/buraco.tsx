import { BuracoGame } from "@/components/buraco/buraco-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function BuracoBody({ language }: { language: Language }) {
  return (
    <>
      <BuracoGame />
      <GameJsonLd game="buraco" language={language} />
    </>
  );
}
