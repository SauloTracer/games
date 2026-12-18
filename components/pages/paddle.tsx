import { PaddleGame } from "@/components/paddle/paddle-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function PaddleBody({ language }: { language: Language }) {
  return (
    <>
      <PaddleGame />
      <GameJsonLd game="paddle" language={language} />
    </>
  );
}
