"use client";

import type { CSSProperties } from "react";
import type { CrosswordEntry, CrosswordPuzzle } from "@/components/crossword/game/types";

type CrosswordBoardProps = {
  puzzle: CrosswordPuzzle;
  letters: string[];
  revealed: Set<number>;
  errors: Set<number>;
  /** null quando a partida acabou e nada está em foco. */
  selected: number | null;
  activeEntry: CrosswordEntry | null;
  gridLabel: string;
  /** "{row}", "{col}" e "{value}" são trocados. */
  cellLabel: string;
  emptyLabel: string;
  onSelect: (cell: number) => void;
};

export function CrosswordBoard({
  puzzle,
  letters,
  revealed,
  errors,
  selected,
  activeEntry,
  gridLabel,
  cellLabel,
  emptyLabel,
  onSelect,
}: CrosswordBoardProps) {
  const { rows, cols, solution, entries } = puzzle;
  const numbers = new Map(entries.map((entry) => [entry.cells[0], entry.number]));
  const active = new Set(selected === null ? [] : activeEntry?.cells);
  // No celular, grade + dica + teclado cabem juntos entre o cabeçalho e o menu de baixo.
  const phoneWidth = `min(${cols * 46}px, max(300px, calc((100svh - 366px) * ${cols / rows})))`;
  const cellSize = `calc(100cqw / ${cols})`;

  return (
    <div className="mx-auto w-full max-w-[--cw-phone] min-[900px]:max-w-[--cw-wide]"
      style={{ containerType: "inline-size", "--cw-wide": `${cols * 46}px`, "--cw-phone": phoneWidth } as CSSProperties}>
      <div
        role="group"
        aria-label={gridLabel}
        data-crossword-grid
        className="grid w-full select-none gap-px overflow-hidden rounded-xl border-2 border-ink bg-ink"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, touchAction: "manipulation" }}
      >
        {Array.from({ length: rows * cols }, (_, cell) => {
          if (solution[cell] === null) {
            return <span key={cell} aria-hidden="true" className="aspect-square bg-[#24314F]" />;
          }
          const isSelected = cell === selected;
          const number = numbers.get(cell);
          const background = isSelected ? "bg-crossword" : active.has(cell) ? "bg-crossword-soft" : "bg-surface hover:bg-chip";
          const color = errors.has(cell) ? "text-[#C62F2F]" : revealed.has(cell) ? "text-[#2F5BD3]" : "text-ink";
          return (
            <button
              key={cell}
              type="button"
              tabIndex={isSelected ? 0 : -1}
              aria-pressed={isSelected}
              aria-invalid={errors.has(cell) || undefined}
              aria-label={cellLabel
                .replace("{row}", String(Math.floor(cell / cols) + 1))
                .replace("{col}", String((cell % cols) + 1))
                .replace("{value}", letters[cell] || emptyLabel)}
              onClick={() => onSelect(cell)}
              className={`relative flex aspect-square items-center justify-center font-display font-extrabold leading-none outline-none ${background} ${color} ${
                isSelected ? "shadow-[inset_0_0_0_2px_#16233F]" : ""
              }`}
              style={{ fontSize: `calc(${cellSize} * 0.56)`, paddingTop: `calc(${cellSize} * 0.14)` }}
            >
              {number ? (
                <span
                  aria-hidden="true"
                  className="absolute left-[7%] top-[6%] font-sans font-bold text-ink-soft"
                  style={{ fontSize: `max(8px, calc(${cellSize} * 0.26))` }}
                >
                  {number}
                </span>
              ) : null}
              {letters[cell]}
              {errors.has(cell) ? (
                <span aria-hidden="true" className="absolute inset-x-[18%] bottom-[7%] h-[2px] rounded bg-[#C62F2F]" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
