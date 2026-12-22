import { SuitIcon } from "@/components/solitaire/components/playing-card";
import type { PokerCard } from "@/components/poker/game/types";

const RANK_LABEL: Record<number, string> = { 11: "J", 12: "Q", 13: "K", 14: "A" };

export const rankLabel = (rank: number) => RANK_LABEL[rank] ?? String(rank);

const FRAME = "relative shrink-0 select-none overflow-hidden rounded-[0.12em] transition-opacity";
const SIZE = { width: "1em", height: "1.4em" };

/**
 * Carta com largura de 1em: quem usa escolhe o tamanho pela fonte (`text-[44px]`),
 * inclusive por breakpoint. Valor e naipe ficam grandes para ler nas cartas pequenas.
 */
export function PokerCardFace({
  card,
  label,
  highlighted = false,
  dimmed = false,
}: {
  card: PokerCard;
  label: string;
  highlighted?: boolean;
  dimmed?: boolean;
}) {
  const red = card.suit === "hearts" || card.suit === "diamonds";
  return (
    <span
      role="img"
      aria-label={label}
      className={`${FRAME} block bg-surface shadow-[0_1px_3px_rgba(0,0,0,0.35)] ${red ? "text-[#C92F2F]" : "text-ink"} ${
        highlighted ? "ring-2 ring-[#FFD15C] sm:ring-[3px]" : ""
      } ${dimmed ? "opacity-60" : ""}`}
      style={SIZE}
    >
      <span
        aria-hidden="true"
        className="absolute left-[0.12em] top-[0.12em] font-display font-extrabold leading-none tracking-[-0.06em]"
        style={{ fontSize: "0.56em" }}
      >
        {rankLabel(card.rank)}
      </span>
      <SuitIcon suit={card.suit} className="absolute bottom-[0.08em] right-[0.08em] h-[0.6em] w-[0.6em]" />
    </span>
  );
}

export function PokerCardBack() {
  return (
    <span
      aria-hidden="true"
      className={`${FRAME} block border border-white/70 bg-ink shadow-[0_1px_3px_rgba(0,0,0,0.35)]`}
      style={{
        ...SIZE,
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.16) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0 2px, transparent 2px 6px)",
      }}
    />
  );
}

export function PokerCardSlot() {
  return (
    <span aria-hidden="true" className="block shrink-0 rounded-[0.12em] border-2 border-dashed border-white/25" style={SIZE} />
  );
}

/** Ficha vista de cima. */
export function ChipIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="11" fill="#E4574C" />
      <circle cx="12" cy="12" r="9" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="4.7 4.7" />
      <circle cx="12" cy="12" r="6" fill="#FFFFFF" />
      <circle cx="12" cy="12" r="4.2" fill="#E4574C" />
    </svg>
  );
}
