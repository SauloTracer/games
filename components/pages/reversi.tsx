import { ReversiGame } from "@/components/reversi/reversi-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function ReversiBody({ language }: { language: Language }) {
  return (
    <>
      <ReversiGame />
      <GameJsonLd game="reversi" language={language} />
    </>
  );
}
