import { NavalGame } from "@/components/naval/naval-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function NavalBody({ language }: { language: Language }) {
  return (
    <>
      <NavalGame />
      <GameJsonLd game="naval" language={language} />
    </>
  );
}
