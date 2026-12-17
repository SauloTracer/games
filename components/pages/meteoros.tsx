import { MeteorosGame } from "@/components/meteoros/meteoros-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function MeteorosBody({ language }: { language: Language }) {
  return (
    <>
      <MeteorosGame />
      <GameJsonLd game="meteoros" language={language} />
    </>
  );
}
