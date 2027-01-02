import { BottlesGame } from "@/components/bottles/bottles-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function BottlesBody({ language }: { language: Language }) {
  return (
    <>
      <BottlesGame />
      <GameJsonLd game="bottles" language={language} />
    </>
  );
}
