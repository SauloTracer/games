import { TakuzuGame } from "@/components/takuzu/takuzu-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function TakuzuBody({ language }: { language: Language }) {
  return (
    <>
      <TakuzuGame />
      <GameJsonLd game="takuzu" language={language} />
    </>
  );
}
