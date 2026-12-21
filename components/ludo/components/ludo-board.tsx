"use client";

import { memo, type MouseEvent } from "react";
import { useLanguage } from "@/components/language-provider";
import { LUDO_COLORS, LudoPieceShape } from "@/components/ludo/components/ludo-piece";
import { COLORS, isSafeCell, startCell } from "@/components/ludo/game/engine";
import { BASE_ORIGIN, baseSlots, HOME_LANE, placePieces, TRACK } from "@/components/ludo/game/layout";
import type { LudoColor, LudoSeat } from "@/components/ludo/game/types";

const GRID = "#B9C2D3";
const STAR = "M0 -0.32 L0.09 -0.1 L0.32 -0.09 L0.14 0.06 L0.2 0.29 L0 0.16 L-0.2 0.29 L-0.14 0.06 L-0.32 -0.09 L-0.09 -0.1 Z";
const HOME_TRIANGLE = ["6,6 7.5,7.5 6,9", "6,6 9,6 7.5,7.5", "9,6 9,9 7.5,7.5", "6,9 7.5,7.5 9,9"];
const START_ARROW_ANGLE = [0, 90, 180, 270];
/** Distância máxima (em casas) entre o toque e a peça, para acertar fácil no celular. */
const TAP_RADIUS = 1.1;

/** Parte fixa do tabuleiro. */
const BoardArt = memo(function BoardArt({ seats, pieceCount }: { seats: LudoSeat[]; pieceCount: number }) {
  return (
    <>
      <rect width="15" height="15" fill="#FFFFFF" />
      {COLORS.map((color) => {
        const { fill, soft } = LUDO_COLORS[color];
        const { x, y } = BASE_ORIGIN[color];
        return (
          <g key={color} opacity={seats[color] === "empty" ? 0.3 : 1}>
            <rect x={x} y={y} width="6" height="6" fill={fill} />
            <rect x={x + 0.85} y={y + 0.85} width="4.3" height="4.3" rx="0.7" fill="#FFFFFF" />
            {baseSlots(color, pieceCount).map((slot) => (
              <circle key={`${slot.x}-${slot.y}`} cx={slot.x} cy={slot.y} r="0.68" fill={soft} stroke={fill} strokeWidth="0.06" />
            ))}
          </g>
        );
      })}
      {TRACK.map((cell, index) => (
        <rect key={index} x={cell.x} y={cell.y} width="1" height="1" fill={isSafeCell(index) ? "#EEF1F7" : "#FFFFFF"} stroke={GRID} strokeWidth="0.04" />
      ))}
      {COLORS.map((color) => {
        const { fill } = LUDO_COLORS[color];
        const start = TRACK[startCell(color)];
        const star = TRACK[startCell(color) + 8];
        return (
          <g key={color}>
            <rect x={start.x} y={start.y} width="1" height="1" fill={fill} stroke={GRID} strokeWidth="0.04" />
            <path
              d="M-0.22 -0.2 L0.2 0 L-0.22 0.2 Z"
              fill="#FFFFFF"
              transform={`translate(${start.x + 0.5} ${start.y + 0.5}) rotate(${START_ARROW_ANGLE[color]})`}
            />
            {HOME_LANE[color].map((cell) => (
              <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width="1" height="1" fill={fill} stroke={GRID} strokeWidth="0.04" />
            ))}
            <path d={STAR} fill="#8794AD" transform={`translate(${star.x + 0.5} ${star.y + 0.5})`} />
            <polygon points={HOME_TRIANGLE[color]} fill={fill} stroke="#FFFFFF" strokeWidth="0.06" />
          </g>
        );
      })}
    </>
  );
});

type LudoBoardProps = {
  seats: LudoSeat[];
  pieces: number[][];
  pieceCount: number;
  turn: LudoColor;
  /** Peças da cor da vez que a pessoa pode escolher agora. */
  movable: number[];
  stepMs: number;
  colorName: (color: LudoColor) => string;
  onMove: (piece: number) => void;
};

export function LudoBoard({ seats, pieces, pieceCount, turn, movable, stepMs, colorName, onMove }: LudoBoardProps) {
  const { t } = useLanguage();
  const placed = placePieces(pieces);
  const isMovable = (piece: (typeof placed)[number]) => piece.color === turn && movable.includes(piece.index);
  const base = BASE_ORIGIN[turn];

  const onBoardClick = (event: MouseEvent<SVGSVGElement>) => {
    if (!movable.length) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 15;
    const y = ((event.clientY - box.top) / box.height) * 15;
    const nearest = placed
      .filter(isMovable)
      .map((piece) => ({ piece, distance: Math.hypot(piece.x - x, piece.y - y) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest && nearest.distance <= TAP_RADIUS) onMove(nearest.piece.index);
  };

  return (
    <svg
      viewBox="0 0 15 15"
      role="group"
      aria-label={t("ludo.board.label")}
      onClick={onBoardClick}
      className="block aspect-square w-full select-none overflow-hidden rounded-2xl border-2 border-ink"
      style={{ touchAction: "manipulation" }}
    >
      <style>{`
        @keyframes ludo-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.16); } }
        @keyframes ludo-turn { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
        .ludo-piece { transition: transform var(--ludo-step) ease-out; }
        .ludo-piece:focus { outline: none; }
        .ludo-piece:focus-visible .ludo-ring { stroke-width: 0.16; }
        .ludo-pulse { animation: ludo-pulse 0.9s ease-in-out infinite; }
        .ludo-turn { animation: ludo-turn 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ludo-piece { transition: none; }
          .ludo-pulse, .ludo-turn { animation: none; }
        }
      `}</style>
      <BoardArt seats={seats} pieceCount={pieceCount} />
      <rect
        className="ludo-turn"
        x={base.x + 0.85}
        y={base.y + 0.85}
        width="4.3"
        height="4.3"
        rx="0.7"
        fill="none"
        stroke="#16233F"
        strokeWidth="0.18"
      />
      {placed.map((piece) => {
        const active = isMovable(piece);
        return (
          <g
            key={`${piece.color}-${piece.index}`}
            className={`ludo-piece ${active ? "cursor-pointer" : ""}`}
            style={{
              transform: `translate(${piece.x}px, ${piece.y}px) scale(${piece.scale})`,
              ["--ludo-step" as string]: `${stepMs}ms`,
            }}
            {...(active
              ? {
                  role: "button",
                  tabIndex: 0,
                  "aria-label": t("ludo.board.move")
                    .replace("{n}", String(piece.index + 1))
                    .replace("{color}", colorName(piece.color)),
                  onKeyDown: (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      event.stopPropagation();
                      onMove(piece.index);
                    }
                  },
                }
              : { "aria-hidden": true })}
          >
            <g className={active ? "ludo-pulse" : undefined}>
              {active ? <circle className="ludo-ring" r="0.47" fill="#FFFFFF" stroke="#16233F" strokeWidth="0.09" /> : null}
              <LudoPieceShape color={piece.color} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
