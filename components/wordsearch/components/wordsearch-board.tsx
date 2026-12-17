"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cellKey, cellsBetween, snapToLine } from "@/components/wordsearch/game/engine";
import type { CellPosition, WordsearchPuzzle } from "@/components/wordsearch/game/types";

/** Cores das palavras achadas (classes literais para o Tailwind enxergar). */
export const FOUND_COLORS = [
  "bg-[#D9CCFF] text-[#2E1B73]",
  "bg-[#FFE08A] text-[#5C4200]",
  "bg-[#BFEBD3] text-[#0F5236]",
  "bg-[#FFC9C9] text-[#7A1E24]",
  "bg-[#BDE3F5] text-[#0B4560]",
  "bg-[#FFD3A8] text-[#6B3500]",
  "bg-[#F5C6EA] text-[#6B1457]",
  "bg-[#D6E6B0] text-[#3A4D0F]",
];

type WordsearchBoardProps = {
  puzzle: WordsearchPuzzle;
  foundCells: Map<string, number>;
  hintCell: CellPosition | null;
  disabled: boolean;
  label: string;
  onSubmit: (cells: CellPosition[]) => boolean;
};

function cellFromPoint(x: number, y: number): CellPosition | null {
  const element = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-cell]");
  if (!element) {
    return null;
  }
  const [row, col] = (element.dataset.cell ?? "").split(":").map(Number);
  return Number.isFinite(row) && Number.isFinite(col) ? { row, col } : null;
}

function same(a: CellPosition | null, b: CellPosition | null) {
  return !!a && !!b && a.row === b.row && a.col === b.col;
}

/**
 * Grade do caça-palavras. Dá para marcar uma palavra de dois jeitos:
 * arrastando da primeira à última letra, ou tocando na primeira e depois na última.
 * No teclado, as setas movem o foco e Enter/Espaço funcionam como o toque.
 */
export function WordsearchBoard({ puzzle, foundCells, hintCell, disabled, label, onSubmit }: WordsearchBoardProps) {
  const [anchor, setAnchor] = useState<CellPosition | null>(null);
  const [current, setCurrent] = useState<CellPosition | null>(null);
  /** Primeira letra marcada com um toque, esperando o toque na última. */
  const [pending, setPending] = useState<CellPosition | null>(null);
  const [focus, setFocus] = useState<CellPosition>({ row: 0, col: 0 });
  const draggingRef = useRef(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const tap = useCallback(
    (cell: CellPosition) => {
      if (!pending) {
        setPending(cell);
        return;
      }
      if (same(pending, cell)) {
        setPending(null);
        return;
      }
      const end = snapToLine(pending, cell);
      const cells = cellsBetween(pending, end);
      if (cells.length < 2) {
        // Não está em linha com a primeira letra: começa uma nova seleção.
        setPending(cell);
        return;
      }
      onSubmit(cells);
      setPending(null);
    },
    [onSubmit, pending],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    const cell = cellFromPoint(event.clientX, event.clientY);
    if (!cell) {
      return;
    }
    event.preventDefault();
    gridRef.current?.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setAnchor(cell);
    setCurrent(cell);
    setFocus(cell);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !anchor) {
      return;
    }
    const cell = cellFromPoint(event.clientX, event.clientY);
    if (cell) {
      const snapped = snapToLine(anchor, cell);
      setCurrent((previous) => (same(previous, snapped) ? previous : snapped));
    }
  };

  const finishDrag = () => {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    if (anchor && current && !same(anchor, current)) {
      onSubmit(cellsBetween(anchor, current));
      setPending(null);
    } else if (anchor) {
      tap(anchor);
    }
    setAnchor(null);
    setCurrent(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (event.key in moves) {
      event.preventDefault();
      const [dr, dc] = moves[event.key];
      const next = {
        row: Math.min(puzzle.size - 1, Math.max(0, focus.row + dr)),
        col: Math.min(puzzle.size - 1, Math.max(0, focus.col + dc)),
      };
      setFocus(next);
      gridRef.current?.querySelector<HTMLElement>(`[data-cell="${cellKey(next)}"]`)?.focus();
    } else if ((event.key === "Enter" || event.key === " ") && !disabled) {
      event.preventDefault();
      tap(focus);
    } else if (event.key === "Escape") {
      setPending(null);
    }
  };

  const selected = new Set(
    (anchor && current ? cellsBetween(anchor, current) : pending ? [pending] : []).map(cellKey),
  );
  const fontClass =
    puzzle.size <= 10
      ? "text-[clamp(0.95rem,4.6vw,1.6rem)]"
      : puzzle.size <= 12
        ? "text-[clamp(0.85rem,3.9vw,1.4rem)]"
        : "text-[clamp(0.75rem,3.4vw,1.2rem)]";

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
      className="grid w-full select-none gap-[2px] rounded-xl"
      style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`, touchAction: "none" }}
    >
      {puzzle.grid.map((row, rowIndex) => (
        <div key={rowIndex} role="row" className="contents">
          {row.map((letter, colIndex) => {
            const position = { row: rowIndex, col: colIndex };
            const key = cellKey(position);
            const foundIndex = foundCells.get(key);
            const isSelected = selected.has(key);
            const isHint = same(hintCell, position);
            const isFocus = same(focus, position);
            const tone = isSelected
              ? "bg-wordsearch text-white"
              : isHint
                ? "animate-pulse bg-wordsearch-soft text-wordsearch-ink ring-2 ring-wordsearch"
                : foundIndex !== undefined
                  ? FOUND_COLORS[foundIndex % FOUND_COLORS.length]
                  : "bg-surface text-ink";
            return (
              <div
                key={key}
                role="gridcell"
                data-cell={key}
                tabIndex={isFocus ? 0 : -1}
                aria-selected={isSelected}
                onFocus={() => setFocus(position)}
                className={`flex aspect-square cursor-pointer items-center justify-center rounded-md font-display font-extrabold leading-none transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink ${fontClass} ${tone}`}
              >
                {letter}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
