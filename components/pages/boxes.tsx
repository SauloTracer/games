import { BoxesGame } from "@/components/boxes/boxes-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function BoxesBody({ language }: { language: Language }) {
  return (
    <>
      <BoxesGame />
      <GameJsonLd game="boxes" language={language} />
    </>
  );
}
