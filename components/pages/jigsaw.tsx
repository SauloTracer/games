import { JigsawGame } from "@/components/jigsaw/jigsaw-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function JigsawBody({ language }: { language: Language }) {
  return (
    <>
      <JigsawGame />
      <GameJsonLd game="jigsaw" language={language} />
    </>
  );
}
