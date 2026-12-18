"use client";

import type { CSSProperties, ReactNode } from "react";
import { isRed } from "@/components/solitaire/game/engine";
import type { Card, Suit } from "@/components/solitaire/game/types";

/** Altura da carta em relação à largura. */
export const CARD_RATIO = 1.4;

const RANK_LABEL: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };

export function rankLabel(rank: number) {
  return RANK_LABEL[rank] ?? String(rank);
}

export function SuitIcon({ suit, className = "", style }: { suit: Suit; className?: string; style?: CSSProperties }) {
  const paths: Record<Suit, string> = {
    hearts: "M12 21.2 3.6 12.9C1.3 10.6 1.4 6.9 3.9 4.9c2.2-1.8 5.4-1.4 7.2.7L12 6.7l.9-1.1c1.8-2.1 5-2.5 7.2-.7 2.5 2 2.6 5.7.3 8z",
    diamonds: "M12 1.8 20.6 12 12 22.2 3.4 12z",
    spades:
      "M12 1.6c3.2 3.6 8.8 7.2 8.8 11.6 0 2.8-2.2 4.7-4.6 4.7-1.4 0-2.6-.6-3.4-1.6.3 1.9 1.2 3.5 2.8 4.9H8.4c1.6-1.4 2.5-3 2.8-4.9-.8 1-2 1.6-3.4 1.6-2.4 0-4.6-1.9-4.6-4.7 0-4.4 5.6-8 8.8-11.6z",
    clubs:
      "M12 2.2a4.6 4.6 0 0 1 3.9 7 4.6 4.6 0 1 1-2.6 7.7c.3 1.8 1.2 3.3 2.7 4.6H8c1.5-1.3 2.4-2.8 2.7-4.6a4.6 4.6 0 1 1-2.6-7.7 4.6 4.6 0 0 1 3.9-7z",
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} style={style} fill="currentColor">
      <path d={paths[suit]} />
    </svg>
  );
}

/**
 * Carta desenhada só com CSS/SVG, no tamanho `width` (px). Tudo dentro dela é proporcional,
 * para a mesma carta servir no celular (≈44px) e no desktop (≈96px).
 * A faixa de cima (valor + naipe) fica visível mesmo com as cartas sobrepostas no tableau.
 */
export function PlayingCard({
  card,
  width,
  highlighted = false,
  className = "",
}: {
  card: Card;
  width: number;
  highlighted?: boolean;
  className?: string;
}) {
  const height = width * CARD_RATIO;
  const radius = Math.max(4, width * 0.1);
  const base: CSSProperties = { width, height, borderRadius: radius };
  const ring = highlighted ? "ring-[3px] ring-solitaire ring-offset-1 ring-offset-surface" : "";

  if (!card.faceUp) {
    return (
      <div
        className={`relative overflow-hidden border border-solitaire-ink/30 bg-solitaire shadow-[0_1px_0_rgba(22,35,63,0.18)] ${ring} ${className}`}
        style={base}
      >
        <div
          className="absolute rounded-[inherit] border border-white/60"
          style={{
            inset: Math.max(2, width * 0.07),
            borderRadius: radius * 0.6,
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 7px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 2px, transparent 2px 7px)",
          }}
        />
      </div>
    );
  }

  const red = isRed(card.suit);
  const color = red ? "text-[#D23C3C]" : "text-ink";
  const face = card.rank > 10;
  const pad = width * 0.08;

  return (
    <div
      className={`relative select-none overflow-hidden border border-line-strong bg-surface shadow-[0_1px_0_rgba(22,35,63,0.14)] ${color} ${ring} ${className}`}
      style={base}
    >
      <div className="absolute flex items-start justify-between" style={{ left: pad, right: pad, top: pad * 0.6 }}>
        <span
          className="font-display font-extrabold leading-none tracking-[-0.04em]"
          style={{ fontSize: width * (card.rank === 10 ? 0.3 : 0.34) }}
        >
          {rankLabel(card.rank)}
        </span>
        <SuitIcon suit={card.suit} style={{ width: width * 0.28, height: width * 0.28, marginTop: width * 0.02 }} />
      </div>
      {face ? (
        <div
          className={`absolute flex items-center justify-center rounded-[inherit] ${red ? "bg-[#FCE7E7]" : "bg-solitaire-soft"}`}
          style={{ left: pad, right: pad, bottom: pad, top: height * 0.34, borderRadius: radius * 0.6 }}
        >
          <span className="font-display font-extrabold leading-none opacity-90" style={{ fontSize: width * 0.42 }}>
            {rankLabel(card.rank)}
          </span>
          <SuitIcon
            suit={card.suit}
            className="absolute"
            style={{ width: width * 0.2, height: width * 0.2, right: width * 0.06, bottom: width * 0.06 }}
          />
        </div>
      ) : (
        <SuitIcon
          suit={card.suit}
          className="absolute left-1/2 -translate-x-1/2"
          style={{ width: width * 0.56, height: width * 0.56, bottom: height * 0.12 }}
        />
      )}
    </div>
  );
}

/** Espaço vazio (fundação, coluna ou monte), com uma marca discreta do que ele aceita. */
export function EmptySlot({
  width,
  label,
  highlighted = false,
  children,
}: {
  width: number;
  label?: string;
  highlighted?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`flex items-center justify-center border-2 border-dashed font-display font-extrabold transition ${
        highlighted ? "border-solitaire bg-solitaire-soft text-solitaire-ink" : "border-line-strong bg-chip/60 text-subtle/60"
      }`}
      style={{ width, height: width * CARD_RATIO, borderRadius: Math.max(4, width * 0.1), fontSize: width * 0.34 }}
    >
      {children ?? label}
    </div>
  );
}
