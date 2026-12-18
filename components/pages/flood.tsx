import { FloodGame } from "@/components/flood/flood-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function FloodBody({ language }: { language: Language }) {
  return (
    <>
      <FloodGame />
      <GameJsonLd game="flood" language={language} />
    </>
  );
}
