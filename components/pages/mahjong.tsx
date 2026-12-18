import { MahjongGame } from "@/components/mahjong/mahjong-game";
import { GameJsonLd } from "@/components/pages/shared";
import type { Language } from "@/lib/i18n";

export function MahjongBody({ language }: { language: Language }) {
  return (
    <>
      <MahjongGame />
      <GameJsonLd game="mahjong" language={language} />
    </>
  );
}
