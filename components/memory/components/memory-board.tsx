"use client";

import { MEMORY_LEVELS } from "@/components/memory/game/engine";
import { MEMORY_SYMBOLS } from "@/components/memory/game/symbols";
import type { MemoryBoard as Board, MemoryLevel } from "@/components/memory/game/types";

type MemoryBoardProps = {
  board: Board;
  level: MemoryLevel;
  animationsEnabled: boolean;
  hiddenLabel: string;
  cardLabel: (position: number) => string;
  symbolNames: string[];
  onFlip: (index: number) => void;
};

const widthByCols: Record<number, string> = {
  4: "max-w-[30rem]",
  6: "max-w-[40rem]",
};

export function MemoryBoard({ board, level, animationsEnabled, hiddenLabel, cardLabel, symbolNames, onFlip }: MemoryBoardProps) {
  const { cols } = MEMORY_LEVELS[level];
  const mismatch = board.open.length === 2;

  return (
    <div className="w-full max-w-[600px] rounded-2xl bg-chip p-2 sm:p-3">
      <div
        data-memory-board
        className={`mx-auto grid w-full gap-1.5 sm:gap-2 ${widthByCols[cols] ?? "max-w-[40rem]"}`}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, touchAction: "manipulation" }}
      >
        {board.cards.map((card, index) => {
          const faceUp = card.matched || board.open.includes(index);
          const symbol = MEMORY_SYMBOLS[card.symbol];
          const Icon = symbol.Icon;
          const wrong = mismatch && board.open.includes(index);
          const name = symbolNames[card.symbol] ?? "";
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onFlip(index)}
              aria-label={`${cardLabel(index + 1)}: ${faceUp ? name : hiddenLabel}`}
              aria-pressed={faceUp}
              disabled={card.matched}
              className="group aspect-square w-full rounded-xl [perspective:600px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default"
            >
              <span
                className={`relative block h-full w-full [transform-style:preserve-3d] ${
                  animationsEnabled ? "transition-transform duration-300 ease-out" : ""
                } ${faceUp ? "[transform:rotateY(180deg)]" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center rounded-xl border border-memory-ink/20 bg-memory shadow-[0_2px_0_#D5DAE5] [backface-visibility:hidden] group-hover:brightness-105"
                >
                  <span className="h-[42%] w-[42%] rounded-full border-[3px] border-white/60" />
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 flex items-center justify-center rounded-xl border-2 [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                    wrong ? "border-slide" : card.matched ? "border-transparent opacity-70" : "border-line-strong"
                  }`}
                  style={{ backgroundColor: symbol.background, color: symbol.color }}
                >
                  <Icon className="h-[55%] w-[55%]" strokeWidth={2.2} />
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
