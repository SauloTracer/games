import { LudoGame } from "@/components/ludo/ludo-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function LudoBody({ language }: { language: Language }) {
  return (
    <>
      <LudoGame />
      <GameJsonLd game="ludo" language={language} />
    </>
  );
}
