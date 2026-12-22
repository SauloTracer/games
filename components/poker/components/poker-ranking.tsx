"use client";

import { useLanguage } from "@/components/language-provider";
import { PokerCardFace, rankLabel } from "@/components/poker/components/poker-card";
import { HAND_CATEGORIES, type HandCategory } from "@/components/poker/game/hands";
import type { PokerCard } from "@/components/poker/game/types";

const SUITS = { s: "spades", h: "hearts", d: "diamonds", c: "clubs" } as const;
const EXAMPLES: Record<HandCategory, string> = {
  royalFlush: "14s 13s 12s 11s 10s",
  straightFlush: "9h 8h 7h 6h 5h",
  quads: "12s 12h 12d 12c 4s",
  fullHouse: "10s 10h 10c 6d 6s",
  flush: "14d 11d 8d 5d 2d",
  straight: "8s 7h 6d 5c 4s",
  trips: "7s 7h 7d 13c 2h",
  twoPair: "11s 11d 5h 5c 9s",
  pair: "14h 14c 10d 7s 3c",
  highCard: "13d 10s 8h 6c 2s",
};

const parse = (text: string): PokerCard[] =>
  text.split(" ").map((item) => ({ rank: Number(item.slice(0, -1)), suit: SUITS[item.slice(-1) as keyof typeof SUITS] }));

/** Ordem das mãos, da mais forte para a mais fraca, com um exemplo de cada. */
export function PokerRanking() {
  const { t } = useLanguage();
  return (
    <details className="group rounded-xl border border-line bg-ground">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-bold text-ink">{t("poker.ranking.title")}</summary>
      <ol className="flex flex-col gap-2.5 px-3 pb-3">
        {[...HAND_CATEGORIES].reverse().map((category, index) => (
          <li key={category} className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-ink">
              {index + 1}. {t(`poker.hands.${category}`)}
            </span>
            <span className="flex gap-1 pl-0.5 text-[26px]">
              {parse(EXAMPLES[category]).map((card, cardIndex) => (
                <PokerCardFace
                  key={cardIndex}
                  card={card}
                  label={t("poker.table.card").replace("{rank}", rankLabel(card.rank)).replace("{suit}", t(`poker.suits.${card.suit}`))}
                />
              ))}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}
