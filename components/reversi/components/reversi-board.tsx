"use client";

import type { Board, Player } from "@/components/reversi/game/types";
import { cellName } from "@/components/reversi/game/engine";

type ReversiBoardProps = {
  board: Board;
  validMoves: number[];
  showHints: boolean;
  lastMove: number | null;
  flipped: number[];
  /** Cor de quem joga agora pelo toque (null quando ninguém pode tocar, ex.: vez do computador). */
  activePlayer: Player | null;
  onPlay: (index: number) => void;
  labels: { black: string; white: string; empty: string; playHere: string; board: string };
};

const keyframes = `
@keyframes reversi-flip { 0% { transform: scaleX(1); } 50% { transform: scaleX(0.1); } 100% { transform: scaleX(1); } }
@keyframes reversi-drop { 0% { transform: scale(0.4); opacity: 0.2; } 100% { transform: scale(1); opacity: 1; } }
@media (prefers-reduced-motion: reduce) { [data-reversi-disc] { animation: none !important; } }
`;

export function ReversiBoard({ board, validMoves, showHints, lastMove, flipped, activePlayer, onPlay, labels }: ReversiBoardProps) {
  const valid = new Set(validMoves);
  const flippedSet = new Set(flipped);

  return (
    <div className="w-full max-w-[600px] rounded-2xl bg-reversi-ink p-2 sm:p-3">
      <style>{keyframes}</style>
      <div
        role="grid"
        aria-label={labels.board}
        className="mx-auto grid aspect-square w-full max-w-[34rem] grid-cols-8 gap-[3px] rounded-xl bg-reversi-ink sm:gap-1"
        style={{ touchAction: "manipulation" }}
      >
        {board.map((cell, index) => {
          const playable = activePlayer !== null && valid.has(index);
          const name = cellName(index);
          const label =
            cell === 1 ? `${name}, ${labels.black}` : cell === 2 ? `${name}, ${labels.white}` : playable ? `${name}, ${labels.playHere}` : `${name}, ${labels.empty}`;
          const animation =
            index === lastMove ? "reversi-drop 220ms ease-out" : flippedSet.has(index) ? "reversi-flip 320ms ease-in-out" : undefined;

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={label}
              disabled={!playable}
              onClick={() => onPlay(index)}
              className={[
                "relative flex aspect-square items-center justify-center rounded-[6px] bg-reversi transition-colors sm:rounded-lg",
                playable ? "cursor-pointer hover:bg-[#A28BE3]" : "cursor-default",
              ].join(" ")}
            >
              {cell !== 0 ? (
                <span
                  key={`${index}-${cell}`}
                  data-reversi-disc
                  className={[
                    "block h-[80%] w-[80%] rounded-full",
                    cell === 1
                      ? "bg-ink shadow-[inset_0_-3px_0_rgba(0,0,0,0.35)]"
                      : "bg-white shadow-[inset_0_-3px_0_#D5DAE5]",
                  ].join(" ")}
                  style={animation ? { animation } : undefined}
                />
              ) : playable && showHints ? (
                <span
                  aria-hidden="true"
                  className={`block h-[26%] w-[26%] rounded-full ${activePlayer === 1 ? "bg-ink/45" : "bg-white/70"}`}
                />
              ) : null}
              {index === lastMove ? (
                <span aria-hidden="true" className="absolute h-[14%] w-[14%] rounded-full bg-sudoku" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
