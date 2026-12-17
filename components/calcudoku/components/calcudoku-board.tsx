"use client";

import type { CSSProperties } from "react";
import { cageLabel } from "@/components/calcudoku/game/engine";
import type { CalcudokuPuzzle } from "@/components/calcudoku/game/types";

type CalcudokuBoardProps = {
  puzzle: CalcudokuPuzzle;
  values: number[];
  notes: number[];
  given: boolean[];
  selected: number;
  cageMap: number[];
  conflicts: Set<number>;
  brokenCages: Set<number>;
  cellLabel: (row: number, col: number, value: number, cage: string) => string;
  onSelect: (cell: number) => void;
};

const THIN = "1px solid #D5DAE5";
const THICK = "3px solid #16233F";

export function CalcudokuBoard({
  puzzle,
  values,
  notes,
  given,
  selected,
  cageMap,
  conflicts,
  brokenCages,
  cellLabel,
  onSelect,
}: CalcudokuBoardProps) {
  const { size, cages } = puzzle;
  const selectedValue = selected >= 0 ? values[selected] : 0;
  const selectedRow = selected >= 0 ? Math.floor(selected / size) : -1;
  const selectedCol = selected >= 0 ? selected % size : -1;
  const noteColumns = size <= 4 ? 2 : 3;

  return (
    <div
      data-calcudoku-board
      role="grid"
      aria-rowcount={size}
      aria-colcount={size}
      className="mx-auto aspect-square w-full max-w-[34rem] overflow-hidden rounded-xl bg-surface"
      style={{
        containerType: "inline-size",
        border: THICK,
        display: "grid",
        gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
        touchAction: "manipulation",
      }}
    >
      {values.map((value, cell) => {
        const row = Math.floor(cell / size);
        const col = cell % size;
        const cageIndex = cageMap[cell];
        const cage = cages[cageIndex];
        const isLabelCell = cage.cells[0] === cell;
        const differentCage = (other: number) => cageMap[other] !== cageIndex;
        const style: CSSProperties = {
          borderTop: row === 0 ? "none" : differentCage(cell - size) ? THICK : THIN,
          borderLeft: col === 0 ? "none" : differentCage(cell - 1) ? THICK : THIN,
          fontSize: `calc(100cqw / ${size} * 0.46)`,
        };
        const isSelected = cell === selected;
        const isPeer = !isSelected && (row === selectedRow || col === selectedCol);
        const sameValue = !isSelected && value !== 0 && value === selectedValue;
        const isConflict = conflicts.has(cell);
        const background = isSelected
          ? "bg-calcudoku-soft"
          : isConflict
            ? "bg-[#FDE2E2]"
            : sameValue
              ? "bg-[#E2DBFB]"
              : isPeer
                ? "bg-[#F6F7FB]"
                : "bg-surface";
        const label = cage.operation === "=" ? "" : cageLabel(cage);

        return (
          <button
            key={cell}
            type="button"
            role="gridcell"
            aria-selected={isSelected}
            aria-label={cellLabel(row + 1, col + 1, value, cageLabel(cage))}
            onClick={() => onSelect(cell)}
            className={`relative flex min-w-0 items-center justify-center font-display font-extrabold leading-none outline-none transition-colors ${background} ${
              isSelected ? "z-[1] shadow-[inset_0_0_0_3px_#7B61E8]" : ""
            }`}
            style={style}
          >
            {isLabelCell && label ? (
              <span
                className={`pointer-events-none absolute left-[6%] top-[4%] font-sans font-bold leading-none ${
                  brokenCages.has(cageIndex) ? "text-[#C53030]" : "text-calcudoku-ink"
                }`}
                style={{ fontSize: `calc(100cqw / ${size} * 0.2)` }}
              >
                {label}
              </span>
            ) : null}
            {value ? (
              <span className={isConflict ? "text-[#C53030]" : given[cell] ? "text-ink" : "text-ink-soft"}>{value}</span>
            ) : notes[cell] ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[8%] bottom-[6%] top-[30%] grid font-sans font-semibold leading-none text-muted"
                style={{
                  gridTemplateColumns: `repeat(${noteColumns}, minmax(0, 1fr))`,
                  fontSize: `calc(100cqw / ${size} * 0.17)`,
                }}
              >
                {Array.from({ length: size }, (_, index) => index + 1).map((note) => (
                  <span key={note} className="flex items-center justify-center">
                    {notes[cell] & (1 << note) ? note : ""}
                  </span>
                ))}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
