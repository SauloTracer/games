"use client";

import { Bomb, Flag, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { MinesweeperBoard as Board, MinesweeperDifficulty } from "@/components/minesweeper/game/types";

/** Tempo do toque longo que marca bandeira no celular. */
const LONG_PRESS_MS = 380;
/** Quanto o dedo pode andar antes de o toque virar rolagem. */
const MOVE_TOLERANCE_PX = 10;

/** Tamanho das casas em px: mínimo (abaixo disso o tabuleiro rola) e máximo por nível. */
const CELL_SIZE: Record<MinesweeperDifficulty, { min: number; max: number }> = {
  easy: { min: 30, max: 46 },
  medium: { min: 20, max: 38 },
  hard: { min: 20, max: 32 },
};

// Cores clássicas dos números (classes completas para o Tailwind enxergar).
const NUMBER_COLOR = [
  "",
  "text-[#2563EB]",
  "text-[#15803D]",
  "text-[#DC2626]",
  "text-[#1E2A78]",
  "text-[#8B1E1E]",
  "text-[#0F766E]",
  "text-ink",
  "text-subtle",
];

type MinesweeperBoardProps = {
  board: Board;
  difficulty: MinesweeperDifficulty;
  finished: "victory" | "defeat" | null;
  label: string;
  describeCell: (row: number, col: number, state: string) => string;
  stateLabels: { hidden: string; flagged: string; mine: string; empty: string; wrongFlag: string };
  onPress: (index: number) => void;
  onAltPress: (index: number) => void;
};

export function MinesweeperBoard({
  board,
  difficulty,
  finished,
  label,
  describeCell,
  stateLabels,
  onPress,
  onAltPress,
}: MinesweeperBoardProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cellSize, setCellSize] = useState(CELL_SIZE[difficulty].max);
  const [focusIndex, setFocusIndex] = useState(0);
  const pressRef = useRef<{ index: number; x: number; y: number; timer: number; fired: boolean } | null>(null);
  const suppressClickRef = useRef(-1);
  const lastPointerTypeRef = useRef("mouse");

  // Mede a casa para ajustar o tamanho dos números e ícones.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const update = () => setCellSize(grid.clientWidth / board.cols);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [board.cols]);

  useEffect(() => {
    setFocusIndex((current) => Math.min(current, board.cells.length - 1));
  }, [board.cells.length]);

  const cancelPress = useCallback(() => {
    if (pressRef.current) {
      window.clearTimeout(pressRef.current.timer);
      pressRef.current = null;
    }
  }, []);

  useEffect(() => cancelPress, [cancelPress]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType === "mouse") return;
    cancelPress();
    const timer = window.setTimeout(() => {
      if (pressRef.current) {
        pressRef.current.fired = true;
        suppressClickRef.current = index;
        onAltPress(index);
      }
    }, LONG_PRESS_MS);
    pressRef.current = { index, x: event.clientX, y: event.clientY, timer, fired: false };
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const press = pressRef.current;
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > MOVE_TOLERANCE_PX) {
      cancelPress();
    }
  };

  const handleClick = (index: number) => {
    if (suppressClickRef.current === index) {
      suppressClickRef.current = -1;
      return;
    }
    suppressClickRef.current = -1;
    onPress(index);
  };

  const focusCell = (index: number) => {
    setFocusIndex(index);
    const button = gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${index}"]`);
    button?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const row = Math.floor(index / board.cols);
    const col = index % board.cols;
    let next: number | null = null;
    switch (event.key) {
      case "ArrowUp":
        next = row > 0 ? index - board.cols : null;
        break;
      case "ArrowDown":
        next = row < board.rows - 1 ? index + board.cols : null;
        break;
      case "ArrowLeft":
        next = col > 0 ? index - 1 : null;
        break;
      case "ArrowRight":
        next = col < board.cols - 1 ? index + 1 : null;
        break;
      case "f":
      case "F":
        event.preventDefault();
        onAltPress(index);
        return;
      default:
        return;
    }
    event.preventDefault();
    if (next !== null) focusCell(next);
  };

  const { min, max } = CELL_SIZE[difficulty];
  const iconSize = Math.max(12, Math.round(cellSize * 0.5));

  return (
    <div className="w-full overflow-x-auto">
      <div
        ref={gridRef}
        role="grid"
        aria-label={label}
        aria-rowcount={board.rows}
        aria-colcount={board.cols}
        className="mx-auto grid select-none gap-[2px] rounded-xl bg-line-strong p-[2px] [-webkit-touch-callout:none]"
        style={{
          gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))`,
          width: `clamp(${board.cols * min}px, 100%, ${board.cols * max}px)`,
          touchAction: "manipulation",
        }}
        onContextMenu={(event) => event.preventDefault()}
      >
        {board.cells.map((cell, index) => {
          const row = Math.floor(index / board.cols);
          const col = index % board.cols;
          const wrongFlag = finished === "defeat" && cell.flagged && !cell.mine;
          const showMine = cell.revealed && cell.mine;
          const showNumber = cell.revealed && !cell.mine && cell.adjacent > 0;

          let state = stateLabels.hidden;
          if (wrongFlag) state = stateLabels.wrongFlag;
          else if (cell.flagged) state = stateLabels.flagged;
          else if (showMine) state = stateLabels.mine;
          else if (showNumber) state = String(cell.adjacent);
          else if (cell.revealed) state = stateLabels.empty;

          const tone = cell.exploded
            ? "bg-[#EF4444] text-white"
            : wrongFlag
              ? "bg-[#FDE2E2] text-[#B91C1C]"
              : cell.revealed
                ? "bg-surface"
                : "bg-minesweeper-soft shadow-[inset_0_-3px_0_rgba(59,42,140,0.16)] hover:bg-[#DDD6FA] active:shadow-none";

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              data-cell={index}
              tabIndex={index === focusIndex ? 0 : -1}
              aria-label={describeCell(row + 1, col + 1, state)}
              onFocus={() => setFocusIndex(index)}
              onClick={() => handleClick(index)}
              onContextMenu={(event) => {
                event.preventDefault();
                // No toque, quem marca é o toque longo (o menu de contexto do sistema é ignorado).
                if (lastPointerTypeRef.current !== "touch" && lastPointerTypeRef.current !== "pen") {
                  onAltPress(index);
                }
              }}
              onPointerDown={(event) => handlePointerDown(event, index)}
              onPointerMove={handlePointerMove}
              onPointerUp={cancelPress}
              onPointerCancel={cancelPress}
              onPointerLeave={cancelPress}
              className={`flex aspect-square items-center justify-center rounded-[4px] font-display font-extrabold leading-none tabular-nums outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ink ${tone} ${
                showNumber ? NUMBER_COLOR[cell.adjacent] : ""
              } ${finished ? "cursor-default" : "cursor-pointer"}`}
              style={{ fontSize: Math.max(11, Math.round(cellSize * 0.56)) }}
            >
              {wrongFlag ? (
                <X size={iconSize} strokeWidth={3} aria-hidden="true" />
              ) : cell.flagged ? (
                <Flag size={iconSize} strokeWidth={2.5} aria-hidden="true" className="fill-[#EF4444] text-[#B91C1C]" />
              ) : showMine ? (
                <Bomb size={iconSize} strokeWidth={2.5} aria-hidden="true" className={cell.exploded ? "text-white" : "text-ink"} />
              ) : showNumber ? (
                cell.adjacent
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
