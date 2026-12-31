"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { SeaFrame } from "@/components/naval/components/sea-frame";
import { ShipShape, shipBox } from "@/components/naval/components/ship-shape";
import { BOARD_SIZE, cellName, isSunk } from "@/components/naval/game/engine";
import type { Sea, ShotMark } from "@/components/naval/game/types";

const keyframes = `
@keyframes naval-splash { 0% { transform: scale(0.2); opacity: 0; } 60% { transform: scale(1.35); } 100% { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { [data-naval-mark] { animation: none !important; } }
`;

type SeaBoardProps = {
  sea: Sea;
  /** "own": mostra todos os navios; "enemy": só os afundados; "reveal": fim de jogo, mostra também os que sobraram. */
  view: "own" | "enemy" | "reveal";
  lastIndex: number | null;
  active?: boolean;
  compact?: boolean;
  /** Presente quando dá para atirar neste mar. */
  onFire?: (index: number) => void;
  labels: { board: string; none: string; miss: string; hit: string; clear: string };
};

function Mark({ mark, isLast }: { mark: ShotMark; isLast: boolean }) {
  if (mark === "none") return null;
  const animation = isLast ? { animation: "naval-splash 320ms ease-out" } : undefined;
  return (
    <svg aria-hidden="true" data-naval-mark viewBox="0 0 20 20" className="pointer-events-none h-full w-full" style={animation}>
      {isLast ? <circle cx="10" cy="10" r="8.6" fill="none" stroke="#FFD166" strokeWidth="1.8" /> : null}
      {mark === "miss" ? <circle cx="10" cy="10" r="3.6" fill="#FFFFFF" /> : null}
      {mark === "clear" ? <circle cx="10" cy="10" r="1.7" fill="#FFFFFF" opacity="0.6" /> : null}
      {mark === "hit" ? (
        <>
          <circle cx="10" cy="10" r="6.4" fill="#E5384F" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function SeaBoard({ sea, view, lastIndex, active = false, compact = false, onFire, labels }: SeaBoardProps) {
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
        {sea.shots.map((mark, index) => {
          const content = <Mark mark={mark} isLast={index === lastIndex} />;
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
              aria-disabled={!playable}
              aria-label={`${cellName(index)}, ${labels[mark]}`}
              onFocus={() => setCursor(index)}
              onClick={() => {
                if (playable) onFire(index);
              }}
              className={`flex min-h-0 min-w-0 items-center justify-center focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-2 focus-visible:outline-sudoku ${
                playable ? "cursor-crosshair [@media(hover:hover)]:hover:bg-white/30" : "cursor-default"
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
