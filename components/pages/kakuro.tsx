import { KakuroGame } from "@/components/kakuro/kakuro-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function KakuroBody({ language }: { language: Language }) {
  return (
    <>
      <KakuroGame />
      <GameJsonLd game="kakuro" language={language} />
    </>
  );
}
