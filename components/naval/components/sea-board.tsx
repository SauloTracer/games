"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { SeaFrame } from "@/components/naval/components/sea-frame";
import { ShipShape, shipBox } from "@/components/naval/components/ship-shape";
import { BOARD_SIZE, cellName, isSunk } from "@/components/naval/game/engine";
import type { Knowledge, KnownMark, Sea } from "@/components/naval/game/types";

const keyframes = `
@keyframes naval-splash { 0% { transform: scale(0.2); opacity: 0; } 60% { transform: scale(1.35); } 100% { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { [data-naval-mark] { animation: none !important; } }
`;

type SeaBoardProps = {
  sea: Sea;
  /** O que mostrar de cada casa. */
  knowledge: Knowledge;
  /** "own": mostra todos os navios; "enemy": só os afundados; "reveal": fim de jogo, mostra também os que sobraram. */
  view: "own" | "enemy" | "reveal";
  /** Casas com o anel amarelo: a última rodada, ou a rodada que a pessoa tocou para conferir. */
  highlighted: number[];
  /** Casas escolhidas para a rodada que ainda não foi disparada. */
  targets?: number[];
  active?: boolean;
  compact?: boolean;
  /** Presente quando dá para atirar neste mar. */
  onFire?: (index: number) => void;
  /** Toque numa casa em dúvida: mostra a rodada dela. */
  onInspect?: (volley: number) => void;
  labels: { board: string; none: string; miss: string; hit: string; clear: string; unsure: string; target: string };
};

function Mark({ mark, isLast, isTarget, hint }: { mark: KnownMark; isLast: boolean; isTarget: boolean; hint: number | null }) {
  if (isTarget) {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none h-full w-full" fill="none" stroke="#FFD166" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="10" cy="10" r="5.4" />
        <path d="M10 1.8v5M10 13.2v5M1.8 10h5M13.2 10h5" />
      </svg>
    );
  }
  if (mark === "none") return null;
  const animation = isLast ? { animation: "naval-splash 320ms ease-out" } : undefined;
  return (
    <svg aria-hidden="true" data-naval-mark viewBox="0 0 20 20" className="pointer-events-none h-full w-full" style={animation}>
      {isLast ? <circle cx="10" cy="10" r="8.6" fill="none" stroke="#FFD166" strokeWidth="1.8" /> : null}
      {mark === "miss" ? <circle cx="10" cy="10" r="3.6" fill="#FFFFFF" /> : null}
      {mark === "clear" ? <circle cx="10" cy="10" r="1.7" fill="#FFFFFF" opacity="0.6" /> : null}
      {mark === "unsure" ? (
        <>
          <circle cx="10" cy="10" r="6.4" fill="#F5B83D" stroke="#16233F" strokeWidth="1" />
          <text x="10" y="13.4" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#16233F">
            {hint}
          </text>
        </>
      ) : null}
      {mark === "hit" ? (
        <>
          <circle cx="10" cy="10" r="6.4" fill="#E5384F" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function SeaBoard({ sea, knowledge, view, highlighted, targets = [], active = false, compact = false, onFire, onInspect, labels }: SeaBoardProps) {
  const [cursor, setCursor] = useState(0);
  const cellsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const row = Math.floor(cursor / BOARD_SIZE);
    const col = cursor % BOARD_SIZE;
    const target =
      event.key === "ArrowUp" && row > 0
        ? cursor - BOARD_SIZE
        : event.key === "ArrowDown" && row < BOARD_SIZE - 1
          ? cursor + BOARD_SIZE
          : event.key === "ArrowLeft" && col > 0
            ? cursor - 1
            : event.key === "ArrowRight" && col < BOARD_SIZE - 1
              ? cursor + 1
              : null;
    if (event.key.startsWith("Arrow")) event.preventDefault();
    if (target !== null) {
      setCursor(target);
      cellsRef.current[target]?.focus();
    }
  };

  const doubtAt = (index: number) => knowledge.doubts.find((doubt) => doubt.cells.includes(index));

  const ships = sea.ships
    .map((ship) => ({ ship, sunk: isSunk(ship, sea.shots) }))
    .filter(({ sunk }) => view !== "enemy" || sunk);

  return (
    <SeaFrame active={active} compact={compact}>
      <style>{keyframes}</style>
      {ships.map(({ ship, sunk }) => (
        <div key={ship.id} className="absolute p-[1px]" style={shipBox(ship)}>
          <ShipShape size={ship.size} horizontal={ship.horizontal} tone={sunk ? "sunk" : view === "reveal" ? "ghost" : "normal"} />
        </div>
      ))}
      <div
        role={onFire ? "group" : "img"}
        aria-label={labels.board}
        onKeyDown={onFire ? onKeyDown : undefined}
        className="absolute inset-0 grid grid-cols-10 grid-rows-[repeat(10,minmax(0,1fr))]"
        style={{ touchAction: "manipulation" }}
      >
        {knowledge.marks.map((mark, index) => {
          const isTarget = targets.includes(index);
          const doubt = mark === "unsure" ? doubtAt(index) : undefined;
          const content = <Mark mark={mark} isLast={highlighted.includes(index)} isTarget={isTarget} hint={doubt?.hits ?? null} />;
          if (!onFire) {
            return <span key={index}>{content}</span>;
          }
          // aria-disabled em vez de disabled: a casa continua no caminho das setas do teclado.
          const playable = active && mark === "none";
          return (
            <button
              key={index}
              ref={(element) => {
                cellsRef.current[index] = element;
              }}
              type="button"
              tabIndex={index === cursor ? 0 : -1}
              aria-disabled={!playable && !doubt}
              aria-pressed={isTarget || undefined}
              aria-label={`${cellName(index)}, ${isTarget ? labels.target : labels[mark]}`}
              onFocus={() => setCursor(index)}
              onClick={() => {
                if (playable) onFire(index);
                else if (doubt) onInspect?.(doubt.volley);
              }}
              className={`flex min-h-0 min-w-0 items-center justify-center focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-2 focus-visible:outline-sudoku ${
                playable ? "cursor-crosshair [@media(hover:hover)]:hover:bg-white/30" : doubt ? "cursor-help" : "cursor-default"
              }`}
            >
              {content}
            </button>
          );
        })}
      </div>
    </SeaFrame>
  );
}
