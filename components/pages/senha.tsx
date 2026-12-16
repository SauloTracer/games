import { SenhaGame } from "@/components/senha/senha-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function SenhaBody({ language }: { language: Language }) {
  return (
    <>
      <SenhaGame />
      <GameJsonLd game="senha" language={language} />
    </>
  );
}
