"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { CellState, NonogramPuzzle } from "@/components/nonogram/game/types";

type NonogramBoardProps = {
  puzzle: NonogramPuzzle;
  cells: CellState[];
  cursor: number;
  rowDone: boolean[][];
  colDone: boolean[][];
  showMistakes: boolean;
  /** Na vitória o tabuleiro só mostra a figura, sem interação. */
  readOnly?: boolean;
  labels: {
    board: string;
    rowClue: (index: number, clue: string) => string;
    colClue: (index: number, clue: string) => string;
    cell: (row: number, col: number, state: CellState) => string;
  };
  onStrokeStart: (index: number, alternate: boolean) => void;
  onStrokeMove: (index: number) => void;
  onStrokeEnd: () => void;
  onCursorMove: (dRow: number, dCol: number) => void;
  onCursorAct: (alternate: boolean) => void;
  onUndo: () => void;
};

/** Tamanho das pistas e das marcas conforme o tabuleiro: 15x15 precisa caber no celular. */
const CLUE_TEXT: Record<number, string> = {
  5: "text-[clamp(0.85rem,3.4vw,1.15rem)]",
  10: "text-[clamp(0.62rem,2.3vw,0.95rem)]",
  15: "text-[clamp(0.5rem,1.9vw,0.8rem)]",
};

function indexFromPoint(clientX: number, clientY: number) {
  const element = document.elementFromPoint(clientX, clientY);
  const value = element instanceof HTMLElement ? element.closest<HTMLElement>("[data-cell]")?.dataset.cell : undefined;
  return value === undefined ? null : Number(value);
}

export function NonogramBoard({
  puzzle,
  cells,
  cursor,
  rowDone,
  colDone,
  showMistakes,
  readOnly = false,
  labels,
  onStrokeStart,
  onStrokeMove,
  onStrokeEnd,
  onCursorMove,
  onCursorAct,
  onUndo,
}: NonogramBoardProps) {
  const { size } = puzzle;
  const gridRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [focused, setFocused] = useState(false);
  const cursorRow = Math.floor(cursor / size);
  const cursorCol = cursor % size;
  const clueText = CLUE_TEXT[size] ?? CLUE_TEXT[10];
  const maxColClues = Math.max(...puzzle.colClues.map((clues) => clues.length));

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (readOnly || (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2)) {
      return;
    }
    const index = indexFromPoint(event.clientX, event.clientY);
    if (index === null) {
      return;
    }
    event.preventDefault();
    gridRef.current?.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    onStrokeStart(index, event.button === 2);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) {
      return;
    }
    const index = indexFromPoint(event.clientX, event.clientY);
    if (index !== null) {
      onStrokeMove(index);
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) {
      return;
    }
    draggingRef.current = false;
    onStrokeEnd();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly) {
      return;
    }
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    if (moves[event.key]) {
      event.preventDefault();
      onCursorMove(...moves[event.key]);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      onCursorAct(false);
    } else if (event.key.toLowerCase() === "x") {
      event.preventDefault();
      onCursorAct(true);
    } else if (event.key.toLowerCase() === "z" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onUndo();
    }
  };

  // Linhas mais grossas a cada 5 casas ajudam a contar.
  const edge = (index: number) => (index === size - 1 ? "outer" : index % 5 === 4 ? "group" : "plain");
  const RIGHT = { outer: "border-r-2 border-r-ink/70", group: "border-r-2 border-r-ink/45", plain: "border-r border-r-line-strong" };
  const BOTTOM = { outer: "border-b-2 border-b-ink/70", group: "border-b-2 border-b-ink/45", plain: "border-b border-b-line-strong" };
  const cellBorder = (row: number, col: number) => `${RIGHT[edge(col)]} ${BOTTOM[edge(row)]}`;

  return (
    <div
      className="grid w-full select-none"
      style={{ gridTemplateColumns: `auto minmax(0, 1fr)`, gridTemplateRows: `auto auto` }}
    >
      {/* Canto vazio */}
      <div />

      {/* Pistas das colunas */}
      <div className="grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {puzzle.colClues.map((clues, col) => {
          const allDone = colDone[col].every(Boolean);
          return (
            <div
              key={col}
              aria-label={labels.colClue(col + 1, clues.join(" "))}
              className={`flex flex-col items-center justify-end gap-0.5 rounded-t-md px-px pb-1 font-display font-bold leading-none tabular-nums ${clueText} ${
                !readOnly && col === cursorCol ? "bg-nonogram-soft" : ""
              }`}
              style={{ minHeight: `${maxColClues * 1.15}em` }}
            >
              {clues.map((value, part) => (
                <span
                  key={part}
                  className={colDone[col][part] || allDone ? "text-ink/25" : "text-ink"}
                >
                  {value}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      {/* Pistas das linhas */}
      <div className="grid" style={{ gridTemplateRows: `repeat(${size}, minmax(0, 1fr))` }}>
        {puzzle.rowClues.map((clues, row) => (
          <div
            key={row}
            aria-label={labels.rowClue(row + 1, clues.join(" "))}
            className={`flex items-center justify-end gap-[0.35em] rounded-l-md pl-1 pr-1.5 font-display font-bold leading-none tabular-nums ${clueText} ${
              !readOnly && row === cursorRow ? "bg-nonogram-soft" : ""
            }`}
          >
            {clues.map((value, part) => (
              <span key={part} className={rowDone[row][part] ? "text-ink/25" : "text-ink"}>
                {value}
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Casas */}
      <div
        ref={gridRef}
        role="grid"
        aria-label={labels.board}
        tabIndex={readOnly ? -1 : 0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="grid aspect-square w-full border-l-2 border-t-2 border-ink/70 outline-none focus-visible:ring-2 focus-visible:ring-nonogram focus-visible:ring-offset-2"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          touchAction: readOnly ? "auto" : "none",
        }}
      >
        {cells.map((state, index) => {
          const row = Math.floor(index / size);
          const col = index % size;
          const mistake = showMistakes && state === 1 && !puzzle.solution[index];
          const isCursor = focused && !readOnly && index === cursor;
          return (
            <div
              key={index}
              role="gridcell"
              data-cell={index}
              aria-label={labels.cell(row + 1, col + 1, state)}
              className={[
                "relative flex aspect-square items-center justify-center",
                cellBorder(row, col),
                state === 1
                  ? mistake
                    ? "bg-[#D9434E]"
                    : "bg-ink"
                  : !readOnly && (row === cursorRow || col === cursorCol)
                    ? "bg-nonogram-soft/60"
                    : "bg-surface",
                readOnly ? "" : "cursor-pointer",
              ].join(" ")}
            >
              {state === 2 ? (
                <svg aria-hidden="true" viewBox="0 0 10 10" className="h-1/2 w-1/2 text-subtle">
                  <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              ) : null}
              {isCursor ? <span aria-hidden="true" className="absolute inset-0.5 rounded-sm ring-2 ring-nonogram" /> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
