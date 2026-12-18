import { Game2048 } from "@/components/2048/game-2048";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function Game2048Body({ language }: { language: Language }) {
  return (
    <>
      <Game2048 />
      <GameJsonLd game="2048" language={language} />
    </>
  );
}
