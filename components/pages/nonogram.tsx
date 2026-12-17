import { NonogramGame } from "@/components/nonogram/nonogram-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function NonogramBody({ language }: { language: Language }) {
  return (
    <>
      <NonogramGame />
      <GameJsonLd game="nonogram" language={language} />
    </>
  );
}
