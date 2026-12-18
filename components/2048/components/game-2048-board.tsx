"use client";

import { useRef, type PointerEvent } from "react";
import type { BoardState, Direction, Tile } from "@/components/2048/game/types";
import { SLIDE_MS } from "@/components/2048/hooks/use-2048-game";

/** Cores das peças: do lilás claro ao roxo, depois amarelo, laranja e rosa até o 2048. */
const TILE_STYLES: Record<number, string> = {
  2: "bg-[#F3F0FF] text-ink",
  4: "bg-[#E4DCFF] text-ink",
  8: "bg-[#C9B8FF] text-ink",
  16: "bg-[#A88BFA] text-white",
  32: "bg-[#8B6CF0] text-white",
  64: "bg-[#6D4FD8] text-white",
  128: "bg-[#FFE27A] text-ink",
  256: "bg-[#FFC94D] text-ink",
  512: "bg-[#FFA94D] text-ink",
  1024: "bg-[#FF8A5B] text-white",
  2048: "bg-[#EE5A7A] text-white",
};
const BIG_TILE_STYLE = "bg-ink text-white";

const GAP = 2.4; // % da largura do tabuleiro
const SWIPE_MIN = 24; // px

function tileFont(value: number, size: number) {
  const digits = String(value).length;
  const base = size <= 3 ? 9 : size === 4 ? 7 : size === 5 ? 5.6 : 4.6; // em cqw
  const scale = digits <= 2 ? 1 : digits === 3 ? 0.82 : digits === 4 ? 0.66 : 0.54;
  return `${(base * scale).toFixed(2)}cqw`;
}

function position(size: number, index: number) {
  const cell = (100 - GAP * (size + 1)) / size;
  return { offset: GAP + index * (cell + GAP), cell };
}

type Props = {
  board: BoardState;
  animations: boolean;
  label: string;
  onMove: (direction: Direction) => void;
};

export function Game2048Board({ board, animations, label, onMove }: Props) {
  const startRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const { size } = board;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    startRef.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onMove(dx > 0 ? "right" : "left");
    } else {
      onMove(dy > 0 ? "down" : "up");
    }
  };

  const renderTile = (tile: Tile, ghost: boolean) => {
    const x = position(size, tile.col);
    const y = position(size, tile.row);
    const animation = !animations || ghost
      ? undefined
      : tile.merged
        ? `g2048-pop 180ms ease-out ${SLIDE_MS - 20}ms backwards`
        : tile.isNew
          ? `g2048-appear 160ms ease-out ${SLIDE_MS}ms backwards`
          : undefined;
    return (
      <div
        key={`${ghost ? "g" : "t"}${tile.id}`}
        aria-hidden="true"
        className={`absolute flex items-center justify-center rounded-[10px] font-display font-extrabold tabular-nums leading-none ${
          TILE_STYLES[tile.value] ?? BIG_TILE_STYLE
        } ${ghost ? "z-0" : "z-10 shadow-[0_2px_0_rgba(22,35,63,0.12)]"}`}
        style={{
          left: `${x.offset}%`,
          top: `${y.offset}%`,
          width: `${x.cell}%`,
          height: `${y.cell}%`,
          fontSize: tileFont(tile.value, size),
          transition: animations ? `left ${SLIDE_MS}ms ease-in-out, top ${SLIDE_MS}ms ease-in-out` : undefined,
          animation,
        }}
      >
        {tile.value}
      </div>
    );
  };

  // Ordem estável por id: o React reaproveita o mesmo nó e a transição de posição acontece.
  const tiles = [...board.tiles].sort((a, b) => a.id - b.id);
  const description = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => board.tiles.find((tile) => tile.row === row && tile.col === col)?.value ?? 0).join(" "),
  ).join(", ");

  return (
    <div
      data-2048-board
      role="img"
      aria-label={`${label}: ${description}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startRef.current = null;
      }}
      className="relative aspect-square w-full max-w-[34rem] select-none rounded-2xl bg-[#D9D2F2]"
      style={{ touchAction: "none", containerType: "inline-size" }}
    >
      <style>{`
        @keyframes g2048-appear { from { transform: scale(0.2); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes g2048-pop { 0% { transform: scale(1); } 45% { transform: scale(1.14); } 100% { transform: scale(1); } }
      `}</style>
      {Array.from({ length: size * size }, (_, index) => {
        const x = position(size, index % size);
        const y = position(size, Math.floor(index / size));
        return (
          <div
            key={index}
            aria-hidden="true"
            className="absolute rounded-[10px] bg-white/45"
            style={{ left: `${x.offset}%`, top: `${y.offset}%`, width: `${x.cell}%`, height: `${y.cell}%` }}
          />
        );
      })}
      {board.ghosts.map((tile) => renderTile(tile, true))}
      {tiles.map((tile) => renderTile(tile, false))}
    </div>
  );
}
