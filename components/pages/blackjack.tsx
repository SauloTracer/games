import { BlackjackGame } from "@/components/blackjack/blackjack-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function BlackjackBody({ language }: { language: Language }) {
  return (
    <>
      <BlackjackGame />
      <GameJsonLd game="blackjack" language={language} />
    </>
  );
}
