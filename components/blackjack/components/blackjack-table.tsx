"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/components/language-provider";
import { handTotal } from "@/components/blackjack/game/engine";
import type { BlackjackOutcome, BlackjackState, Card } from "@/components/blackjack/game/types";
import { CARD_RATIO, PlayingCard, rankLabel } from "@/components/solitaire/components/playing-card";

const OUTCOME_TONE: Record<BlackjackOutcome, string> = {
  blackjack: "bg-[#F5B83D] text-ink",
  win: "bg-[#CDEFDD] text-[#0F5236]",
  push: "bg-white text-ink",
  lose: "bg-ink text-white",
  bust: "bg-ink text-white",
  surrender: "bg-ink text-white",
};

function CardBack({ width }: { width: number }) {
  return (
    <div
      className="border-[3px] border-white bg-blackjack"
      style={{
        width,
        height: width * CARD_RATIO,
        borderRadius: Math.max(4, width * 0.1),
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 8px)",
      }}
    />
  );
}

/**
 * Cartas em leque. `room` é a largura disponível em cartas: quanto mais cartas, mais elas se
 * sobrepõem, para uma mão comprida nunca sair da mesa.
 */
function CardFan({
  cards,
  width,
  room,
  hideSecond = false,
  delays,
  label,
}: {
  cards: Card[];
  width: number;
  room: number;
  hideSecond?: boolean;
  delays: number[];
  label: string;
}) {
  const step = Math.min(0.56, (room - 1) / Math.max(1, cards.length - 1));
  return (
    <div role="img" aria-label={label} className="flex" style={{ height: width * CARD_RATIO }}>
      {cards.map((card, index) => {
        const hidden = hideSecond && index === 1;
        return (
          <div
            // A carta fechada troca de key ao virar, para a virada também ser animada.
            key={hidden ? "hidden" : card.id}
            className="blackjack-card shrink-0"
            style={{ marginLeft: index ? width * (step - 1) : 0, animationDelay: `${delays[index] ?? 0}ms` } as CSSProperties}
          >
            {hidden ? <CardBack width={width} /> : <PlayingCard card={card} width={width} />}
          </div>
        );
      })}
    </div>
  );
}

export function BlackjackTable({ state, cardMs }: { state: BlackjackState; cardMs: number }) {
  const { t } = useLanguage();
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(300);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
      setCompact(window.innerHeight < 720 && window.innerWidth < 900);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { hands, dealer, phase } = state;
  const holeHidden = phase === "insurance" || phase === "player";
  const count = hands.length;
  const columns = count <= 2 || width >= 560 ? Math.max(1, count) : 2;
  const columnWidth = (width - (columns - 1) * 8) / columns;
  // Em telas baixas as cartas encolhem para mesa e botões caberem juntos entre o topo e o menu.
  const solo = compact ? 50 : Math.round(Math.max(60, Math.min(92, width * 0.19)));
  const cardWidth = count > 1 ? Math.round(Math.max(44, Math.min(solo, (columnWidth - 16) / 2.6))) : solo;
  const roomFor = (space: number, card: number) => Math.max(1.6, space / card);

  const cardName = (card: Card) => `${rankLabel(card.rank)} ${t(`blackjack.suits.${card.suit}`)}`;
  const totalText = (cards: Card[]) => {
    const { total, soft } = handTotal(cards);
    return soft && total < 21 ? `${total - 10} / ${total}` : String(total);
  };
  const shownDealer = holeHidden ? dealer.slice(0, 1) : dealer;
  const pill = "inline-flex h-7 items-center rounded-full px-3 text-sm font-bold tabular-nums";

  return (
    <div className="w-full rounded-[20px] bg-blackjack-ink p-1.5 shadow-inner">
      <style>{`
        @keyframes blackjack-card { from { opacity: 0; transform: translate(40px, -28px) rotate(6deg); } }
        .blackjack-card { animation: blackjack-card 260ms ease-out backwards; }
        @media (prefers-reduced-motion: reduce) { .blackjack-card { animation: none; } }
      `}</style>
      <div className="rounded-2xl border-2 border-white/25 px-2 py-3 sm:px-4 sm:py-4">
        <div ref={ref} className="flex w-full flex-col items-center gap-3 text-white">
          <section className="flex flex-col items-center gap-2" aria-label={t("blackjack.table.dealer")}>
            <p className="flex h-7 items-center gap-2 text-sm font-bold">
              {t("blackjack.table.dealer")}
              {dealer.length ? <span className={`${pill} bg-white text-ink`}>{totalText(shownDealer)}</span> : null}
            </p>
            {dealer.length ? (
              <CardFan
                cards={dealer}
                width={solo}
                room={roomFor(width, solo)}
                hideSecond={holeHidden}
                delays={holeHidden ? [cardMs, cardMs * 3] : []}
                label={[...shownDealer.map(cardName), ...(holeHidden ? [t("blackjack.table.hidden")] : [])].join(", ")}
              />
            ) : (
              <div className="flex gap-2" style={{ height: solo * CARD_RATIO }} aria-hidden="true">
                {[0, 1].map((slot) => (
                  <div key={slot} className="h-full rounded-lg border-2 border-dashed border-white/30" style={{ width: solo }} />
                ))}
              </div>
            )}
          </section>

          <p className={`text-center text-xs font-semibold uppercase tracking-[0.08em] text-white/80 ${compact || (count > 2 && columns === 2) ? "hidden" : ""}`}>
            {t("blackjack.table.pays")} · {t(state.rules.hitSoft17 ? "blackjack.table.hit17" : "blackjack.table.stand17")}
          </p>

          <div className="flex w-full flex-wrap justify-center gap-2">
            {count ? (
              hands.map((hand, index) => {
                const current = phase === "player" && index === state.active;
                const highlight = current && count > 1;
                const name = count > 1 ? t("blackjack.table.hand").replace("{n}", String(index + 1)) : t("blackjack.table.you");
                return (
                  <section
                    key={index}
                    aria-label={name}
                    aria-current={current ? "true" : undefined}
                    className={`flex min-w-0 flex-col items-center gap-2 rounded-xl py-1.5 transition ${highlight ? "bg-white/20 ring-2 ring-white" : ""}`}
                    style={{ width: count > 1 ? columnWidth : "100%" }}
                  >
                    <CardFan
                      cards={hand.cards}
                      width={cardWidth}
                      room={roomFor(columnWidth - 12, cardWidth)}
                      delays={hand.cards.length === 2 && !hand.split ? [0, cardMs * 2] : []}
                      label={hand.cards.map(cardName).join(", ")}
                    />
                    <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold">
                      {name}
                      <span className={`${pill} bg-white text-ink`}>{totalText(hand.cards)}</span>
                      {/* Com a mesa dividida, o resultado ocupa o lugar da aposta para a mão não crescer. */}
                      {count > 1 && hand.outcome ? null : (
                        <span className={`${pill} bg-black/30`}>{t("blackjack.table.bet").replace("{value}", String(hand.bet))}</span>
                      )}
                      {hand.outcome ? (
                        <span className={`${pill} ${OUTCOME_TONE[hand.outcome]}`}>{t(`blackjack.outcome.${hand.outcome}`)}</span>
                      ) : null}
                    </p>
                  </section>
                );
              })
            ) : (
              <p
                className="flex items-center justify-center text-center text-base font-semibold"
                style={{ height: solo * CARD_RATIO + 48 }}
              >
                {t("blackjack.table.empty")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
