import { MemoryGame } from "@/components/memory/memory-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function MemoryBody({ language }: { language: Language }) {
  return (
    <>
      <MemoryGame />
      <GameJsonLd game="memory" language={language} />
    </>
  );
}
