import { Ligue4Game } from "@/components/ligue4/ligue4-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function Ligue4Body({ language }: { language: Language }) {
  return (
    <>
      <Ligue4Game />
      <GameJsonLd game="ligue4" language={language} />
    </>
  );
}
