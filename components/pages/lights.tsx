import { LightsGame } from "@/components/lights/lights-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function LightsBody({ language }: { language: Language }) {
  return (
    <>
      <LightsGame />
      <GameJsonLd game="lights" language={language} />
    </>
  );
}
