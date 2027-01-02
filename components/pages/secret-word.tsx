import { SecretWordGame } from "@/components/secret-word/secret-word-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function SecretWordBody({ language }: { language: Language }) {
  return (
    <>
      <SecretWordGame />
      <GameJsonLd game="secretWord" language={language} />
    </>
  );
}
