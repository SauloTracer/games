"use client";

import type { CSSProperties } from "react";
import { runStatus } from "@/components/kakuro/game/engine";
import type { KakuroPuzzle } from "@/components/kakuro/game/types";

type KakuroBoardProps = {
  puzzle: KakuroPuzzle;
  values: number[];
  notes: number[];
  selected: number | null;
  conflicts: Set<number>;
  showErrors: boolean;
  /** Rótulos acessíveis: "{row}", "{col}", "{value}" são trocados. */
  cellLabel: string;
  emptyLabel: string;
  clueLabel: string;
  onSelect: (index: number) => void;
};

function clueTone(status: "open" | "correct" | "wrong", showErrors: boolean) {
  if (status === "correct") {
    return "text-kakuro";
  }
  if (status === "wrong" && showErrors) {
    return "text-[#FF8A8A]";
  }
  return "text-white";
}

export function KakuroBoard({
  puzzle,
  values,
  notes,
  selected,
  conflicts,
  showErrors,
  cellLabel,
  emptyLabel,
  clueLabel,
  onSelect,
}: KakuroBoardProps) {
  const { rows, cols, cells, runs, acrossRunOf, downRunOf } = puzzle;
  const selectedAcross = selected !== null ? acrossRunOf[selected] : -1;
  const selectedDown = selected !== null ? downRunOf[selected] : -1;

  // Situação de cada sequência, indexada pela casa preta que tem a pista.
  const acrossStatus = new Map<number, ReturnType<typeof runStatus>>();
  const downStatus = new Map<number, ReturnType<typeof runStatus>>();
  runs.forEach((run) => {
    const clueCell = run.direction === "across" ? run.cells[0] - 1 : run.cells[0] - cols;
    (run.direction === "across" ? acrossStatus : downStatus).set(clueCell, runStatus(run, values));
  });

  // Tamanho das fontes proporcional à casa (100cqw = largura do tabuleiro).
  const boardStyle = { containerType: "inline-size" } as CSSProperties;
  const cellSize = `calc(100cqw / ${cols})`;

  return (
    <div className="w-full" style={boardStyle}>
      <div
        role="grid"
        aria-rowcount={rows}
        aria-colcount={cols}
        className="grid w-full select-none gap-px overflow-hidden rounded-xl border-2 border-ink bg-ink"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, touchAction: "manipulation" }}
      >
        {cells.map((cell, index) => {
          const row = Math.floor(index / cols);
          const col = index % cols;

          if (cell.kind === "block") {
            const hasClue = cell.across !== null || cell.down !== null;
            const parts = [
              cell.down !== null ? `↓ ${cell.down}` : "",
              cell.across !== null ? `→ ${cell.across}` : "",
            ].filter(Boolean);
            return (
              <div
                key={index}
                role="gridcell"
                aria-label={hasClue ? clueLabel.replace("{value}", parts.join(", ")) : undefined}
                className="relative aspect-square bg-[#24314F]"
              >
                {hasClue ? (
                  <>
                    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 10 10" preserveAspectRatio="none">
                      <line x1="0" y1="0" x2="10" y2="10" stroke="#5B6A8C" strokeWidth="0.35" />
                    </svg>
                    {cell.across !== null ? (
                      <span
                        aria-hidden="true"
                        className={`absolute right-[8%] top-[6%] font-display font-extrabold leading-none tabular-nums ${clueTone(acrossStatus.get(index) ?? "open", showErrors)}`}
                        style={{ fontSize: `calc(${cellSize} * 0.3)` }}
                      >
                        {cell.across}
                      </span>
                    ) : null}
                    {cell.down !== null ? (
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-[6%] left-[8%] font-display font-extrabold leading-none tabular-nums ${clueTone(downStatus.get(index) ?? "open", showErrors)}`}
                        style={{ fontSize: `calc(${cellSize} * 0.3)` }}
                      >
                        {cell.down}
                      </span>
                    ) : null}
                  </>
                ) : null}
              </div>
            );
          }

          const value = values[index];
          const isSelected = selected === index;
          const inSelectedRun = !isSelected && (acrossRunOf[index] === selectedAcross || downRunOf[index] === selectedDown);
          const isConflict = conflicts.has(index);
          const noteMask = notes[index];

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-selected={isSelected}
              aria-label={cellLabel
                .replace("{row}", String(row))
                .replace("{col}", String(col))
                .replace("{value}", value ? String(value) : emptyLabel)}
              onClick={() => onSelect(index)}
              className={[
                "relative flex aspect-square items-center justify-center font-display font-extrabold leading-none outline-none transition-colors",
                isSelected ? "z-[1] bg-kakuro-soft shadow-[inset_0_0_0_3px_#7C5CD6]" : inSelectedRun ? "bg-[#F4F1FD]" : "bg-surface hover:bg-chip",
                isConflict ? "text-[#C62F2F]" : "text-ink",
              ].join(" ")}
              style={{ fontSize: `calc(${cellSize} * 0.55)` }}
            >
              {value ? (
                value
              ) : noteMask ? (
                <span aria-hidden="true" className="grid h-full w-full grid-cols-3 grid-rows-3 p-[6%]">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                    <span
                      key={digit}
                      className="flex items-center justify-center font-sans font-semibold text-muted"
                      style={{ fontSize: `calc(${cellSize} * 0.22)` }}
                    >
                      {noteMask & (1 << digit) ? digit : ""}
                    </span>
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
