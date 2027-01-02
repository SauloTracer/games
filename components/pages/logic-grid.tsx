import { LogicGridGame } from "@/components/logic-grid/logic-grid-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function LogicGridBody({ language }: { language: Language }) {
  return (
    <>
      <LogicGridGame />
      <GameJsonLd game="logic-grid" language={language} />
    </>
  );
}
