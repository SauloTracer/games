import { WordsearchGame } from "@/components/wordsearch/wordsearch-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function WordsearchBody({ language }: { language: Language }) {
  return (
    <>
      <WordsearchGame />
      <GameJsonLd game="wordsearch" language={language} />
    </>
  );
}
