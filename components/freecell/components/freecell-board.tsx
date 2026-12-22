"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { COLUMN_COUNT, getMovingCards } from "@/components/freecell/game/engine";
import type { Card, FreecellMove, FreecellSource, FreecellState, FreecellTarget } from "@/components/freecell/game/types";
import { CARD_RATIO, EmptySlot, PlayingCard, SuitIcon } from "@/components/solitaire/components/playing-card";

/** Espaço entre colunas, em relação à largura da carta. */
const GAP_RATIO = 0.14;
const NARROW_GAP_RATIO = 0.07;
const MAX_CARD_WIDTH = 92;
/** Quanto de cada carta coberta aparece, em relação à altura dela. */
const FAN_RATIO = 0.32;
/** Distância (px) que o dedo/mouse precisa andar para virar arrasto em vez de toque. */
const DRAG_THRESHOLD = 6;

type DragState = {
  source: FreecellSource;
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
  column: (index: number) => string;
  cell: (index: number) => string;
  foundation: string;
  cells: string;
  foundations: string;
};

type FreecellBoardProps = {
  game: FreecellState;
  hint: FreecellMove | null;
  tapToMove: boolean;
  labels: BoardLabels;
  onMove: (source: FreecellSource, target: FreecellTarget) => boolean;
  onAutoMove: (source: FreecellSource) => boolean;
};

/** Deslocamento vertical das cartas de uma coluna; aperta quando a coluna fica alta demais. */
function columnStep(count: number, cardHeight: number) {
  const step = cardHeight * FAN_RATIO;
  const maxHeight = cardHeight * 5;
  return count > 1 ? Math.min(step, Math.max(cardHeight * 0.24, (maxHeight - cardHeight) / (count - 1))) : step;
}

export function FreecellBoard({ game, hint, tapToMove, labels, onMove, onAutoMove }: FreecellBoardProps) {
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
  const gapRatio = width < 520 ? NARROW_GAP_RATIO : GAP_RATIO;
  const cardWidth = Math.min(MAX_CARD_WIDTH, Math.floor(width / (COLUMN_COUNT + (COLUMN_COUNT - 1) * gapRatio)));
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
      const candidates: Array<{ target: FreecellTarget; area: number }> = [];
      dropRefs.current.forEach((element, key) => {
        const rect = element.getBoundingClientRect();
        const overlapX = Math.min(rect.right, floating.right) - Math.max(rect.left, floating.left);
        const overlapY = Math.min(rect.bottom, floating.bottom) - Math.max(rect.top, floating.top);
        if (overlapX <= 0 || overlapY <= 0) {
          return;
        }
        const [zone, index] = key.split(":");
        candidates.push({
          target: { zone: zone as FreecellTarget["zone"], index: Number(index) },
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

  const startDrag = (source: FreecellSource) => (event: ReactPointerEvent<HTMLElement>) => {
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

  const onCardKey = (source: FreecellSource) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onAutoMove(source);
    }
  };

  const draggingIds = new Set(drag?.active ? drag.cards.map((card) => card.id) : []);
  const isHintTarget = (zone: FreecellTarget["zone"], index: number) =>
    Boolean(hint && hint.target.zone === zone && hint.target.index === index);

  /** Contorno da Dica, em volta da carta ou do espaço vazio. */
  const mark = (marked: boolean, content: ReactNode) => (
    <div
      className={marked ? "animate-pulse outline outline-[3px] outline-offset-1 outline-freecell" : ""}
      style={{ borderRadius: Math.max(4, cardWidth * 0.1) }}
    >
      {content}
    </div>
  );

  const gridStyle = { gridTemplateColumns: `repeat(${COLUMN_COUNT}, ${cardWidth}px)`, columnGap: gap };

  /** Carta que pode ser pega. As cobertas por outras fora de sequência deixam a página rolar. */
  const renderCard = (source: FreecellSource, card: Card, top: number, marked: boolean) => {
    const movable = getMovingCards(game, source).length > 0;
    return (
      <div
        key={card.id}
        role="button"
        tabIndex={movable ? 0 : -1}
        aria-disabled={!movable}
        aria-label={labels.card(card)}
        onPointerDown={startDrag(source)}
        onKeyDown={onCardKey(source)}
        className={`absolute left-0 outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ink ${
          movable ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        } ${draggingIds.has(card.id) ? "opacity-0" : ""}`}
        // Sem isso o navegador rola a página em vez de arrastar a carta.
        style={{ top, touchAction: movable ? "none" : "auto" }}
      >
        {mark(marked, <PlayingCard card={card} width={cardWidth} />)}
      </div>
    );
  };

  return (
    <div ref={rootRef} className="w-full select-none" data-freecell-board>
      {cardWidth > 0 ? (
        <div className="flex flex-col items-center" style={{ gap: Math.max(12, gap * 1.6) }}>
          {/* Sem os títulos, uma carta na célula e uma na fundação parecem a mesma coisa. */}
          <div
            className="grid text-center text-[11px] font-bold uppercase leading-none tracking-[0.06em] text-subtle"
            style={{ ...gridStyle, marginBottom: -4 }}
          >
            <span className="col-span-4">{labels.cells}</span>
            <span className="col-span-4">{labels.foundations}</span>
          </div>

          {/* Linha de cima: quatro células livres e as quatro fundações. */}
          <div className="grid" style={gridStyle}>
            {game.cells.map((card, index) => (
              <div
                key={`c${index}`}
                ref={registerDrop(`cell:${index}`)}
                className="relative"
                role="group"
                aria-label={labels.cell(index + 1)}
                style={{ width: cardWidth, height: cardHeight }}
              >
                {mark(isHintTarget("cell", index), <EmptySlot width={cardWidth} />)}
                {card ? renderCard({ zone: "cell", index }, card, 0, hint?.source.zone === "cell" && hint.source.index === index) : null}
              </div>
            ))}

            {game.foundations.map((pile, index) => {
              const top = pile[pile.length - 1];
              return (
                <div
                  key={`f${index}`}
                  ref={registerDrop(`foundation:${index}`)}
                  role="group"
                  aria-label={top ? `${labels.foundation}: ${labels.card(top)}` : labels.foundation}
                  style={{ width: cardWidth, height: cardHeight }}
                >
                  {mark(
                    isHintTarget("foundation", index),
                    top ? (
                      <PlayingCard card={top} width={cardWidth} />
                    ) : (
                      <EmptySlot width={cardWidth}>
                        <span className="flex flex-col items-center gap-0.5 leading-none">
                          A
                          <span className="flex gap-px opacity-80">
                            {(["spades", "hearts", "diamonds", "clubs"] as const).map((suit) => (
                              <SuitIcon key={suit} suit={suit} style={{ width: cardWidth * 0.14, height: cardWidth * 0.14 }} />
                            ))}
                          </span>
                        </span>
                      </EmptySlot>
                    ),
                  )}
                </div>
              );
            })}
          </div>

          {/* As oito colunas. */}
          <div className="grid items-start" style={{ ...gridStyle, minHeight: cardHeight * 3.8 }}>
            {game.tableau.map((column, index) => {
              const step = columnStep(column.length, cardHeight);
              const targeted = isHintTarget("tableau", index);
              return (
                <div
                  key={`t${index}`}
                  ref={registerDrop(`tableau:${index}`)}
                  className="relative"
                  role="group"
                  aria-label={labels.column(index + 1)}
                  style={{ width: cardWidth, height: Math.max(0, column.length - 1) * step + cardHeight * 1.5 }}
                >
                  {column.length === 0 ? mark(targeted, <EmptySlot width={cardWidth} />) : null}
                  {column.map((card, cardIndex) =>
                    renderCard(
                      { zone: "tableau", index, cardIndex },
                      card,
                      cardIndex * step,
                      (hint?.source.zone === "tableau" && hint.source.index === index && cardIndex >= hint.source.cardIndex) ||
                        (targeted && cardIndex === column.length - 1),
                    ),
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {drag?.active
        ? createPortal(
            <div
              ref={floatRef}
              className="pointer-events-none fixed left-0 top-0 z-[70] drop-shadow-[0_14px_22px_rgba(22,35,63,0.28)]"
              style={{ width: cardWidth, willChange: "transform" }}
            >
              {drag.cards.map((card, index) => (
                <div
                  key={card.id}
                  className={index === 0 ? "relative" : "absolute left-0"}
                  style={index === 0 ? undefined : { top: cardHeight * FAN_RATIO * index }}
                >
                  <PlayingCard card={card} width={cardWidth} />
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
