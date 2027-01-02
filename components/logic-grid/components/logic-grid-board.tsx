"use client";

import { Check, X } from "lucide-react";
import { Fragment, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cellIndex } from "@/components/logic-grid/game/engine";
import type { PuzzleText } from "@/components/logic-grid/game/text";
import type { LogicGridPuzzle, Mark } from "@/components/logic-grid/game/types";

type LogicGridBoardProps = {
  puzzle: LogicGridPuzzle;
  text: PuzzleText;
  /** Marcas do jogador e o que aparece (com os X automáticos). */
  marks: Mark[];
  shown: Mark[];
  wrong: number[];
  hintCell: number | null;
  readOnly: boolean;
  /** Mostra só o cruzamento destas duas categorias; null mostra a tabela inteira. */
  pair: [number, number] | null;
  label: string;
  cellLabel: (x: string, y: string, mark: Mark) => string;
  onTap: (index: number, value?: Mark) => void;
  onUndo: () => void;
};

const STRIP = 24;
const MIN_CELL = 28;
const MAX_CELL = 40;
const MAX_CELL_PAIR = 56;

/**
 * Tabela em escada: cada par de categorias aparece uma única vez. Nas colunas vão todas as
 * categorias menos a das pessoas; nas linhas, as pessoas e depois as outras de trás para a frente.
 */
export function LogicGridBoard({
  puzzle,
  text,
  marks,
  shown,
  wrong,
  hintCell,
  readOnly,
  pair,
  label,
  cellLabel,
  onTap,
  onUndo,
}: LogicGridBoardProps) {
  const { size, categories } = puzzle;
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState("0-0");

  const columns = pair ? [pair[1]] : Array.from({ length: categories - 1 }, (_, index) => index + 1);
  const rows = pair ? [pair[0]] : [0, ...columns.slice(1).reverse()];
  const wrongSet = useMemo(() => new Set(wrong), [wrong]);
  const columnCount = columns.length * size;
  const headerWidth = pair ? 92 : 96;
  const maxCell = pair ? MAX_CELL_PAIR : MAX_CELL;
  const cursorExists = (() => {
    const [row, col] = cursor.split("-").map(Number);
    return row < rows.length * size && col < (columns.length - Math.floor(row / size)) * size;
  })();
  const tabStop = cursorExists ? cursor : "0-0";

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      onUndo();
      return;
    }
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    const position = (event.target as HTMLElement).dataset.cell;
    if (!step || !position) return;
    event.preventDefault();
    const [row, col] = position.split("-").map(Number);
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${row + step[0]}-${col + step[1]}"]`)?.focus();
  };

  const isActive = (entity: number) => active !== null && (active.x === entity || active.y === entity);
  const nameClass = "flex items-center justify-center overflow-hidden bg-logicGrid-soft text-[11px] font-bold uppercase tracking-[0.04em] text-logicGrid-ink";
  const vertical = { writingMode: "vertical-rl", transform: "rotate(180deg)" } as const;

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        ref={gridRef}
        role="group"
        aria-label={label}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setActive(null)}
        className="mx-auto grid select-none touch-manipulation"
        style={{
          gridTemplateColumns: `${STRIP}px ${headerWidth}px repeat(${columnCount}, minmax(${MIN_CELL}px, 1fr))`,
          gridTemplateRows: `${STRIP}px 92px`,
          maxWidth: STRIP + headerWidth + columnCount * maxCell,
        }}
      >
        {columns.map((category, block) => (
          <Fragment key={category}>
            <div
              className={`${nameClass} rounded-t-lg border border-b-0 border-ink/70`}
              style={{ gridRow: 1, gridColumn: `${3 + block * size} / span ${size}` }}
            >
              <span className="truncate px-1">{text.categoryName(category)}</span>
            </div>
            {Array.from({ length: size }, (_, item) => {
              const entity = category * size + item;
              return (
                <div
                  key={entity}
                  className={`flex items-center justify-center border-t border-ink/70 text-[13px] font-semibold leading-none text-ink ${
                    item === 0 ? "border-l" : "border-l border-l-line-strong"
                  } ${item === size - 1 && block === columns.length - 1 ? "border-r border-r-ink/70" : ""} ${item === 0 ? "border-l-ink/70" : ""} ${
                    isActive(entity) ? "bg-logicGrid" : "bg-surface"
                  }`}
                  style={{ gridRow: 2, gridColumn: 3 + block * size + item }}
                >
                  <span className="whitespace-nowrap" style={vertical}>
                    {text.label(entity)}
                  </span>
                </div>
              );
            })}
          </Fragment>
        ))}

        {rows.map((rowCategory, rowBlock) => (
          <Fragment key={rowCategory}>
            <div
              className={`${nameClass} rounded-l-lg border border-r-0 border-ink/70`}
              style={{ gridColumn: 1, gridRow: `${3 + rowBlock * size} / span ${size}` }}
            >
              <span className="whitespace-nowrap" style={vertical}>
                {text.categoryName(rowCategory)}
              </span>
            </div>
            {Array.from({ length: size }, (_, item) => {
              const x = rowCategory * size + item;
              const row = rowBlock * size + item;
              const last = item === size - 1;
              return (
                <Fragment key={x}>
                  <div
                    className={`sticky left-0 z-[1] flex min-w-0 items-center border-l border-l-ink/70 px-1.5 text-[13px] font-semibold leading-tight text-ink ${
                      item === 0 ? "border-t border-t-ink/70" : "border-t border-t-line-strong"
                    } ${last && rowBlock === rows.length - 1 ? "border-b border-b-ink/70" : ""} ${isActive(x) ? "bg-logicGrid" : "bg-surface"}`}
                    style={{ gridColumn: 2, gridRow: 3 + row }}
                  >
                    <span className="min-w-0 truncate">{text.label(x)}</span>
                  </div>
                  {columns.slice(0, columns.length - rowBlock).flatMap((category, block) =>
                    Array.from({ length: size }, (_, other) => {
                      const y = category * size + other;
                      const col = block * size + other;
                      const index = cellIndex(puzzle, x, y);
                      const mark = shown[index];
                      const isWrong = wrongSet.has(index);
                      const key = `${row}-${col}`;
                      const edgeRight = other === size - 1 && block === columns.length - rowBlock - 1;
                      // A borda de baixo fecha o bloco quando não há outro embaixo dele.
                      const edgeBottom = last && block >= columns.length - rowBlock - 1;
                      return (
                        <button
                          key={key}
                          type="button"
                          data-cell={key}
                          data-index={index}
                          tabIndex={key === tabStop ? 0 : -1}
                          aria-disabled={readOnly}
                          aria-label={cellLabel(text.label(x), text.label(y), mark)}
                          onClick={() => onTap(index)}
                          onContextMenu={(event) => {
                            event.preventDefault();
                            onTap(index, 1);
                          }}
                          onFocus={() => {
                            setCursor(key);
                            setActive({ x, y });
                          }}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse") setActive({ x, y });
                          }}
                          className={`relative flex aspect-square items-center justify-center border-l border-t focus-visible:z-[2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink ${
                            other === 0 ? "border-l-ink/70" : "border-l-line-strong"
                          } ${item === 0 ? "border-t-ink/70" : "border-t-line-strong"} ${edgeRight ? "border-r border-r-ink/70" : ""} ${
                            edgeBottom ? "border-b border-b-ink/70" : ""
                          } ${
                            isWrong
                              ? "bg-[#FDE2E2] text-[#B42318]"
                              : mark === 1
                                ? "bg-logicGrid text-ink"
                                : marks[index] === 2
                                  ? "bg-surface text-ink/70"
                                  : "bg-surface text-ink/35"
                          } ${hintCell === index ? "ring-2 ring-inset ring-ink" : ""} ${readOnly ? "cursor-default" : "hover:brightness-95"}`}
                          style={{ gridRow: 3 + row, gridColumn: 3 + col }}
                        >
                          {mark === 1 ? <Check aria-hidden="true" strokeWidth={3.5} className="h-[62%] w-[62%]" /> : null}
                          {mark === 2 ? <X aria-hidden="true" strokeWidth={2.5} className="h-[46%] w-[46%]" /> : null}
                        </button>
                      );
                    }),
                  )}
                </Fragment>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
