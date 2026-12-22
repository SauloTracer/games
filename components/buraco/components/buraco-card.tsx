import type { CSSProperties } from "react";
import { isJoker, rankOf, suitOf } from "@/components/buraco/game/engine";
import type { Card } from "@/components/buraco/game/types";
import { rankLabel, SuitIcon } from "@/components/solitaire/components/playing-card";

export const CARD_RATIO = 1.42;
const SUITS = ["spades", "hearts", "clubs", "diamonds"] as const;
const RED = "#C92A3A";

/**
 * Carta em CSS/SVG no tamanho `width`. Valor e naipe ficam empilhados na lateral esquerda,
 * que é a parte visível quando as cartas estão em leque.
 */
export function BuracoCard({
  card,
  width,
  wild = false,
  fresh = false,
  style,
}: {
  card: Card;
  width: number;
  /** Está valendo como curinga no jogo. */
  wild?: boolean;
  fresh?: boolean;
  style?: CSSProperties;
}) {
  const joker = isJoker(card);
  const suit = suitOf(card);
  const color = joker ? "#7A1230" : suit % 2 === 1 ? RED : "#16233F";
  const strip = width * 0.44;
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0 select-none overflow-hidden border"
      style={{
        width,
        height: width * CARD_RATIO,
        borderRadius: Math.max(4, width * 0.11),
        color,
        backgroundColor: wild || joker ? "#FBE3E8" : "#FFFFFF",
        borderColor: fresh ? "#B23A5B" : "#C4CBDA",
        boxShadow: fresh ? "inset 0 0 0 1.5px #B23A5B" : "0 1px 2px rgba(22,35,63,0.16)",
        ...style,
      }}
    >
      <span className="absolute left-0 top-0 flex flex-col items-center" style={{ width: strip, paddingTop: width * 0.06 }}>
        <span
          className="font-display font-extrabold leading-none tracking-[-0.06em]"
          style={{ fontSize: width * (joker ? 0.42 : rankOf(card) === 10 ? 0.36 : 0.42) }}
        >
          {joker ? "★" : rankLabel(rankOf(card))}
        </span>
        {joker ? null : <SuitIcon suit={SUITS[suit]} style={{ width: width * 0.29, height: width * 0.29, marginTop: width * 0.03 }} />}
      </span>
      {joker ? (
        <span className="absolute bottom-[6%] right-[8%] font-display font-extrabold leading-none" style={{ fontSize: width * 0.62 }}>
          ★
        </span>
      ) : (
        <SuitIcon suit={SUITS[suit]} className="absolute bottom-[8%] right-[8%]" style={{ width: width * 0.48, height: width * 0.48 }} />
      )}
    </span>
  );
}

export function CardBack({ width, className = "" }: { width: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block shrink-0 overflow-hidden border border-buraco-ink/40 bg-buraco ${className}`}
      style={{ width, height: width * CARD_RATIO, borderRadius: Math.max(3, width * 0.11) }}
    >
      <span
        className="absolute border border-white/60"
        style={{
          inset: Math.max(2, width * 0.08),
          borderRadius: Math.max(2, width * 0.06),
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 6px)",
        }}
      />
    </span>
  );
}

/** Cartas sobrepostas em uma linha. */
export function CardFan({
  cards,
  width,
  step = 0.46,
  wild = -1,
  fresh = [],
}: {
  cards: Card[];
  width: number;
  /** Parte visível de cada carta, em relação à largura. */
  step?: number;
  wild?: number;
  fresh?: Card[];
}) {
  return (
    <span className="flex">
      {cards.map((card, index) => (
        <BuracoCard
          key={card}
          card={card}
          width={width}
          wild={index === wild}
          fresh={fresh.includes(card)}
          style={{ marginLeft: index ? -width * (1 - step) : 0 }}
        />
      ))}
    </span>
  );
}
