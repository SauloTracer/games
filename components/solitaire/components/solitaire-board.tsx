"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { RotateCcw } from "lucide-react";
import { createPortal } from "react-dom";
import { CARD_RATIO, EmptySlot, PlayingCard, SuitIcon } from "@/components/solitaire/components/playing-card";
import { getMovingCards, TABLEAU_COLUMNS, type Hint } from "@/components/solitaire/game/engine";
import type { Card, CardSource, CardTarget, SolitaireState } from "@/components/solitaire/game/types";

/** Espaço entre colunas, em relação à largura da carta. */
const GAP_RATIO = 0.14;
const MAX_CARD_WIDTH = 96;
/** Distância (px) que o dedo/mouse precisa andar para virar arrasto em vez de toque. */
const DRAG_THRESHOLD = 6;

type DragState = {
  source: CardSource;
  cards: Card[];
  pointerId: number;
  startX: number;
  startY: number;
  /** Onde o ponteiro pegou a carta, em relação ao canto dela. */
  grabX: number;
  grabY: number;
  active: boolean;
};

type BoardLabels = {
  card: (card: Card) => string;
  hiddenCard: string;
  stock: string;
  recycle: string;
  column: (index: number) => string;
  foundation: string;
  waste: string;
};

type SolitaireBoardProps = {
  game: SolitaireState;
  hint: Hint | null;
  tapToMove: boolean;
  labels: BoardLabels;
  onDraw: () => void;
  onMove: (source: CardSource, target: CardTarget) => boolean;
  onAutoMove: (source: CardSource) => boolean;
};

function sourceKey(source: CardSource) {
  return source.zone === "tableau" ? `t${source.index}-${source.cardIndex}` : source.zone === "waste" ? "w" : `f${source.index}`;
}

function sameTarget(a: CardTarget | null | undefined, zone: CardTarget["zone"], index: number) {
  return Boolean(a && a.zone === zone && a.index === index);
}

/** Deslocamento vertical das cartas de uma coluna; aperta quando a coluna fica alta demais. */
function columnOffsets(column: Card[], cardHeight: number) {
  const down = cardHeight * 0.12;
  const up = cardHeight * 0.3;
  const minUp = cardHeight * 0.24;
  const maxHeight = cardHeight * 4.8;
  const raw = column.slice(0, -1).reduce((total, card) => total + (card.faceUp ? up : down), 0);
  const scale = raw + cardHeight > maxHeight && raw > 0 ? Math.max(minUp / up, (maxHeight - cardHeight) / raw) : 1;
  const tops: number[] = [];
  let y = 0;
  column.forEach((card) => {
    tops.push(y);
    y += (card.faceUp ? up : down) * scale;
  });
  return { tops, height: (tops[tops.length - 1] ?? 0) + cardHeight };
}

export function SolitaireBoard({ game, hint, tapToMove, labels, onDraw, onMove, onAutoMove }: SolitaireBoardProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const dropRefs = useRef(new Map<string, HTMLElement>());
  const dragRef = useRef<DragState | null>(null);
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<DragState | null>(null);

  useLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) {
      return;
    }
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Em telas estreitas o espaço entre colunas encolhe para as cartas ficarem maiores.
  const gapRatio = width < 520 ? GAP_RATIO * 0.55 : GAP_RATIO;
  const cardWidth = Math.min(MAX_CARD_WIDTH, Math.floor(width / (TABLEAU_COLUMNS + (TABLEAU_COLUMNS - 1) * gapRatio)));
  const cardHeight = cardWidth * CARD_RATIO;
  const gap = cardWidth * gapRatio;

  const registerDrop = useCallback(
    (key: string) => (element: HTMLElement | null) => {
      if (element) dropRefs.current.set(key, element);
      else dropRefs.current.delete(key);
    },
    [],
  );

  const placeFloating = useCallback((x: number, y: number) => {
    const state = dragRef.current;
    const element = floatRef.current;
    if (state && element) {
      element.style.transform = `translate3d(${x - state.grabX}px, ${y - state.grabY}px, 0)`;
    }
  }, []);

  /** Solta a pilha: tenta os destinos que ela cobre, do que tem mais área em comum ao que tem menos. */
  const drop = useCallback(
    (state: DragState) => {
      const floating = floatRef.current?.firstElementChild?.getBoundingClientRect();
      if (!floating) {
        return;
      }
      const candidates: Array<{ target: CardTarget; area: number }> = [];
      dropRefs.current.forEach((element, key) => {
        const rect = element.getBoundingClientRect();
        const overlapX = Math.min(rect.right, floating.right) - Math.max(rect.left, floating.left);
        const overlapY = Math.min(rect.bottom, floating.bottom) - Math.max(rect.top, floating.top);
        if (overlapX <= 0 || overlapY <= 0) {
          return;
        }
        const [zone, index] = key.split(":");
        candidates.push({
          target: { zone: zone === "f" ? "foundation" : "tableau", index: Number(index) },
          area: overlapX * overlapY,
        });
      });
      candidates.sort((a, b) => b.area - a.area);
      for (const candidate of candidates) {
        if (onMove(state.source, candidate.target)) {
          return;
        }
      }
    },
    [onMove],
  );

  useEffect(() => {
    if (!drag) {
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      const state = dragRef.current;
      if (!state || event.pointerId !== state.pointerId) {
        return;
      }
      if (!state.active) {
        if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < DRAG_THRESHOLD) {
          return;
        }
        state.active = true;
        setDrag({ ...state });
      }
      event.preventDefault();
      placeFloating(event.clientX, event.clientY);
    };

    const finish = (event: PointerEvent, cancelled: boolean) => {
      const state = dragRef.current;
      if (!state || event.pointerId !== state.pointerId) {
        return;
      }
      if (!cancelled) {
        if (state.active) {
          drop(state);
        } else if (tapToMove) {
          onAutoMove(state.source);
        }
      }
      dragRef.current = null;
      setDrag(null);
    };

    const onPointerUp = (event: PointerEvent) => finish(event, false);
    const onPointerCancel = (event: PointerEvent) => finish(event, true);

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
    };
  }, [drag, drop, onAutoMove, placeFloating, tapToMove]);

  // Depois de virar arrasto, a pilha flutuante aparece já embaixo do dedo.
  useLayoutEffect(() => {
    if (drag?.active) {
      placeFloating(drag.startX, drag.startY);
    }
  }, [drag?.active, drag?.startX, drag?.startY, placeFloating]);

  const startDrag = (source: CardSource) => (event: ReactPointerEvent<HTMLElement>) => {
    if (dragRef.current || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    const cards = getMovingCards(game, source);
    if (!cards.length) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const state: DragState = {
      source,
      cards,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      grabX: event.clientX - rect.left,
      grabY: event.clientY - rect.top,
      active: false,
    };
    dragRef.current = state;
    setDrag(state);
  };

  const onCardKey = (source: CardSource) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onAutoMove(source);
    }
  };

  const draggingIds = new Set(drag?.active ? drag.cards.map((card) => card.id) : []);
  const hintSource = hint?.kind === "move" ? sourceKey(hint.source) : null;
  const hintTarget = hint?.kind === "move" ? hint.target : null;

  /** Props comuns a uma carta que pode ser pega (arrastada ou tocada). */
  const grabProps = (source: CardSource, card: Card) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": labels.card(card),
    onPointerDown: startDrag(source),
    onKeyDown: onCardKey(source),
    // Sem isso o navegador rola a página em vez de arrastar a carta.
    style: { touchAction: "none" as const },
    className: "cursor-grab outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ink active:cursor-grabbing",
  });

  const wasteTop = game.waste[game.waste.length - 1];
  // Virando 3, as últimas três aparecem em leque; virando 1, a de baixo só aparece ao arrastar a de cima.
  const wasteFan = game.drawCount === 3 ? game.waste.slice(-3) : game.waste.slice(-2);
  const fanStep = game.drawCount === 3 ? cardWidth * 0.24 : 0;

  return (
    <div ref={rootRef} className="w-full select-none" data-solitaire-board>
      {cardWidth > 0 ? (
        <div className="flex flex-col" style={{ gap: gap * 2.2 }}>
          {/* Linha de cima: monte, descarte e as quatro fundações. */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${TABLEAU_COLUMNS}, ${cardWidth}px)`, columnGap: gap }}>
            <button
              type="button"
              onClick={onDraw}
              aria-label={game.stock.length ? `${labels.stock} (${game.stock.length})` : labels.recycle}
              className={`relative rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ink ${hint?.kind === "draw" ? "animate-pulse" : ""}`}
              style={{ width: cardWidth, height: cardHeight, touchAction: "manipulation" }}
            >
              {game.stock.length ? (
                <>
                  {game.stock.length > 1 ? (
                    <div className="absolute" style={{ left: 2, top: 2 }}>
                      <PlayingCard card={game.stock[0]} width={cardWidth} />
                    </div>
                  ) : null}
                  <div className="absolute left-0 top-0">
                    <PlayingCard card={game.stock[game.stock.length - 1]} width={cardWidth} highlighted={hint?.kind === "draw"} />
                  </div>
                </>
              ) : (
                <EmptySlot width={cardWidth} highlighted={hint?.kind === "draw"}>
                  {game.waste.length ? <RotateCcw size={Math.round(cardWidth * 0.4)} aria-hidden="true" /> : null}
                </EmptySlot>
              )}
            </button>

            <div className="relative col-span-2" aria-label={labels.waste} role="group" style={{ height: cardHeight }}>
              {wasteFan.length ? (
                wasteFan.map((card, index) => {
                  const isTop = card.id === wasteTop?.id;
                  const left = index * fanStep;
                  if (!isTop) {
                    return (
                      <div key={card.id} className="absolute top-0" style={{ left }}>
                        <PlayingCard card={card} width={cardWidth} />
                      </div>
                    );
                  }
                  const props = grabProps({ zone: "waste" }, card);
                  return (
                    <div
                      key={card.id}
                      {...props}
                      className={`absolute top-0 ${props.className} ${draggingIds.has(card.id) ? "opacity-0" : ""}`}
                      style={{ ...props.style, left }}
                    >
                      <PlayingCard card={card} width={cardWidth} highlighted={hintSource === "w"} />
                    </div>
                  );
                })
              ) : (
                <div className="opacity-50">
                  <EmptySlot width={cardWidth} />
                </div>
              )}
            </div>

            {game.foundations.map((pile, index) => {
              const top = pile[pile.length - 1];
              const below = pile[pile.length - 2];
              const highlighted = sameTarget(hintTarget, "foundation", index);
              return (
                <div
                  key={`f${index}`}
                  ref={registerDrop(`f:${index}`)}
                  className="relative"
                  role="group"
                  aria-label={top ? `${labels.foundation}: ${labels.card(top)}` : labels.foundation}
                  style={{ width: cardWidth, height: cardHeight }}
                >
                  {below && draggingIds.has(top?.id ?? "") ? (
                    <div className="absolute inset-0">
                      <PlayingCard card={below} width={cardWidth} />
                    </div>
                  ) : null}
                  {top ? (
                    (() => {
                      const props = grabProps({ zone: "foundation", index }, top);
                      return (
                        <div
                          {...props}
                          className={`absolute inset-0 ${props.className} ${draggingIds.has(top.id) ? "opacity-0" : ""}`}
                        >
                          <PlayingCard card={top} width={cardWidth} highlighted={highlighted || hintSource === `f${index}`} />
                        </div>
                      );
                    })()
                  ) : (
                    <EmptySlot width={cardWidth} highlighted={highlighted}>
                      <span className="flex flex-col items-center gap-0.5 leading-none">
                        A
                        <span className="flex gap-px opacity-80">
                          {(["spades", "hearts", "diamonds", "clubs"] as const).map((suit) => (
                            <SuitIcon key={suit} suit={suit} style={{ width: cardWidth * 0.14, height: cardWidth * 0.14 }} />
                          ))}
                        </span>
                      </span>
                    </EmptySlot>
                  )}
                </div>
              );
            })}
          </div>

          {/* Tableau: sete colunas. */}
          <div
            className="grid items-start"
            style={{ gridTemplateColumns: `repeat(${TABLEAU_COLUMNS}, ${cardWidth}px)`, columnGap: gap }}
          >
            {game.tableau.map((column, index) => {
              const { tops, height } = columnOffsets(column, cardHeight);
              const highlighted = sameTarget(hintTarget, "tableau", index);
              return (
                <div
                  key={`t${index}`}
                  ref={registerDrop(`t:${index}`)}
                  className="relative"
                  role="group"
                  aria-label={labels.column(index + 1)}
                  style={{ width: cardWidth, height: Math.max(height, cardHeight) + cardHeight * 0.6 }}
                >
                  {column.length === 0 ? <EmptySlot width={cardWidth} label="K" highlighted={highlighted} /> : null}
                  {column.map((card, cardIndex) => {
                    const top = tops[cardIndex];
                    const isLast = cardIndex === column.length - 1;
                    const ring = (hintSource === `t${index}-${cardIndex}`) || (highlighted && isLast);
                    if (!card.faceUp) {
                      return (
                        <div key={card.id} className="absolute left-0" style={{ top }} aria-label={labels.hiddenCard}>
                          <PlayingCard card={card} width={cardWidth} />
                        </div>
                      );
                    }
                    const props = grabProps({ zone: "tableau", index, cardIndex }, card);
                    return (
                      <div
                        key={card.id}
                        {...props}
                        className={`absolute left-0 ${props.className} ${draggingIds.has(card.id) ? "opacity-0" : ""}`}
                        style={{ ...props.style, top }}
                      >
                        <PlayingCard card={card} width={cardWidth} highlighted={ring} />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {drag?.active ? (
        createPortal(
          <div
            ref={floatRef}
            className="pointer-events-none fixed left-0 top-0 z-[70] drop-shadow-[0_14px_22px_rgba(22,35,63,0.28)]"
            style={{ width: cardWidth, willChange: "transform" }}
          >
            {drag.cards.map((card, index) => (
              <div key={card.id} className={index === 0 ? "relative" : "absolute left-0"} style={index === 0 ? undefined : { top: cardHeight * 0.3 * index }}>
                <PlayingCard card={card} width={cardWidth} />
              </div>
            ))}
          </div>,
          document.body,
        )
      ) : null}
    </div>
  );
}
