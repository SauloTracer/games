"use client";

import { useRef, type KeyboardEvent } from "react";
import type { CellValue } from "@/components/takuzu/game/types";

type TakuzuBoardProps = {
  size: number;
  cells: CellValue[];
  givens: CellValue[];
  conflicts: Set<number>;
  hintCell: number | null;
  label: string;
  cellLabel: (row: number, col: number, value: CellValue, given: boolean) => string;
  onCycle: (index: number, reverse: boolean) => void;
  onSet: (index: number, value: CellValue) => void;
};

/**
 * Grade do Binário. Clique/toque alterna vazio → 0 → 1; botão direito volta no ciclo.
 * Pelo teclado: setas movem, 0/1 marcam, espaço alterna, Delete/Backspace apaga.
 */
export function TakuzuBoard({ size, cells, givens, conflicts, hintCell, label, cellLabel, onCycle, onSet }: TakuzuBoardProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusCell = (index: number) => refs.current[index]?.focus();

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (event.key in moves) {
      event.preventDefault();
      const [dr, dc] = moves[event.key];
      const nextRow = (row + dr + size) % size;
      const nextCol = (col + dc + size) % size;
      focusCell(nextRow * size + nextCol);
      return;
    }
    if (event.key === "0" || event.key === "1") {
      event.preventDefault();
      onSet(index, Number(event.key) as CellValue);
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      onSet(index, -1);
    }
  };

  const textSize = size <= 6 ? "text-[clamp(1.3rem,5vw,2rem)]" : size <= 8 ? "text-[clamp(1.1rem,4vw,1.7rem)]" : "text-[clamp(0.85rem,3vw,1.35rem)]";
  const gap = size <= 8 ? "gap-1.5 sm:gap-2" : "gap-1 sm:gap-1.5";

  return (
    <div className="w-full max-w-[600px] rounded-2xl bg-chip p-2 sm:p-3">
      <div
        role="grid"
        aria-label={label}
        className={`mx-auto grid aspect-square w-full max-w-[34rem] ${gap}`}
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, touchAction: "manipulation" }}
      >
        {cells.map((value, index) => {
          const row = Math.floor(index / size);
          const col = index % size;
          const given = givens[index] !== -1;
          const conflict = conflicts.has(index);
          const hinted = hintCell === index;
          const tone =
            value === 1
              ? given
                ? "border-takuzu-ink bg-takuzu-ink text-white"
                : "border-takuzu bg-takuzu text-ink"
              : value === 0
                ? given
                  ? "border-ink bg-ink text-white"
                  : "border-line-strong bg-surface text-ink"
                : "border-line bg-ground text-transparent hover:bg-takuzu-soft";
          return (
            <button
              key={index}
              ref={(element) => {
                refs.current[index] = element;
              }}
              type="button"
              role="gridcell"
              aria-label={cellLabel(row + 1, col + 1, value, given)}
              aria-readonly={given}
              aria-invalid={conflict || undefined}
              tabIndex={index === 0 ? 0 : -1}
              onClick={() => !given && onCycle(index, false)}
              onContextMenu={(event) => {
                event.preventDefault();
                if (!given) onCycle(index, true);
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={[
                "relative flex aspect-square select-none items-center justify-center rounded-lg border-2 font-display font-extrabold leading-none transition duration-100 sm:rounded-xl",
                textSize,
                tone,
                given ? "cursor-default" : "cursor-pointer active:scale-95",
                conflict ? "ring-2 ring-[#D93636] ring-offset-1 ring-offset-chip" : "",
                hinted && !conflict ? "ring-2 ring-takuzu-ink ring-offset-2 ring-offset-chip" : "",
              ].join(" ")}
            >
              {value === -1 ? "" : value}
              {conflict ? (
                <span aria-hidden="true" className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[#D93636]" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
