"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useLanguage } from "@/components/language-provider";
import { landingRow } from "@/components/ligue4/game/engine";
import { COLUMNS, ROWS, type Board, type Player } from "@/components/ligue4/game/types";
import { pieceClass } from "@/components/ligue4/components/ligue4-piece";

type Ligue4BoardProps = {
  board: Board;
  turn: Player;
  /** Se o jogador da vez pode soltar peças agora (falso enquanto o computador pensa ou no fim). */
  interactive: boolean;
  winSet: Set<number>;
  lastMoveIndex: number;
  animations: boolean;
  onPlay: (column: number) => void;
};

export function Ligue4Board({ board, turn, interactive, winSet, lastMoveIndex, animations, onPlay }: Ligue4BoardProps) {
  const { t } = useLanguage();
  const [hover, setHover] = useState<number | null>(null);
  /** Coluna escolhida pelo teclado. */
  const [cursor, setCursor] = useState(3);
  const selected = hover ?? cursor;

  // Teclado: ← → escolhem a coluna, ↓ / Enter / Espaço soltam, 1–7 soltam direto.
  useEffect(() => {
    if (!interactive) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setHover(null);
        setCursor((value) => (value + COLUMNS - 1) % COLUMNS);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setHover(null);
        setCursor((value) => (value + 1) % COLUMNS);
      } else if (event.key === "ArrowDown" || ((event.key === "Enter" || event.key === " ") && target === document.body)) {
        event.preventDefault();
        onPlay(cursor);
      } else if (/^[1-7]$/.test(event.key)) {
        const column = Number(event.key) - 1;
        setCursor(column);
        onPlay(column);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cursor, interactive, onPlay]);

  const previewRow = interactive ? landingRow(board, selected) : -1;

  return (
    <div className="w-full max-w-[560px]">
      <style>{`@keyframes ligue4-drop { from { transform: translateY(var(--ligue4-from)); } 70% { transform: translateY(0); } 85% { transform: translateY(-6%); } to { transform: translateY(0); } }`}</style>

      {/* Indicador da coluna escolhida, com a peça da vez. */}
      <div className="grid grid-cols-7 gap-1.5 px-2 pb-1.5 sm:gap-2 sm:px-3" aria-hidden="true">
        {Array.from({ length: COLUMNS }, (_, column) => (
          <div key={column} className="flex aspect-[2/1] items-end justify-center">
            {interactive && column === selected ? (
              <span className={`block h-[70%] w-[70%] rounded-t-full opacity-80 transition ${pieceClass[turn]}`} />
            ) : null}
          </div>
        ))}
      </div>

      <div
        role="grid"
        aria-label={t("ligue4.board.label")}
        className="relative grid grid-cols-7 gap-1.5 overflow-hidden rounded-2xl bg-ligue4 p-2 shadow-[0_6px_0_#3B2A86] sm:gap-2 sm:p-3"
        onMouseLeave={() => setHover(null)}
      >
        {Array.from({ length: COLUMNS }, (_, column) => {
          const full = board[column] !== 0;
          return (
            <button
              key={column}
              type="button"
              role="gridcell"
              disabled={!interactive || full}
              onClick={() => {
                setCursor(column);
                onPlay(column);
              }}
              onMouseEnter={() => setHover(column)}
              aria-label={t("ligue4.board.column").replace("{n}", String(column + 1))}
              className={`flex flex-col gap-1.5 rounded-xl p-0.5 outline-none transition focus-visible:ring-2 focus-visible:ring-white sm:gap-2 ${
                interactive && !full ? "cursor-pointer" : "cursor-default"
              } ${interactive && column === selected ? "bg-white/15" : ""}`}
              style={{ touchAction: "manipulation" }}
            >
              {Array.from({ length: ROWS }, (_, row) => {
                const index = row * COLUMNS + column;
                const cell = board[index];
                const winning = winSet.has(index);
                return (
                  <span
                    key={row}
                    className="relative block aspect-square w-full rounded-full bg-[#F6F4FD] shadow-[inset_0_3px_0_rgba(22,35,63,0.18)]"
                  >
                    {cell !== 0 ? (
                      <span
                        className={`absolute inset-0 block rounded-full ${pieceClass[cell]} ${
                          winning ? "ring-4 ring-white ring-offset-2 ring-offset-transparent" : ""
                        } ${winSet.size && !winning ? "opacity-60" : ""}`}
                        style={
                          animations
                            ? ({
                                "--ligue4-from": `calc(${-(row + 1)} * (100% + 8px) - 12px)`,
                                animation: `ligue4-drop ${180 + row * 45}ms ease-in`,
                              } as CSSProperties)
                            : undefined
                        }
                      >
                        {index === lastMoveIndex && !winSet.size ? (
                          <span className="absolute inset-[38%] rounded-full bg-white/70" aria-hidden="true" />
                        ) : null}
                      </span>
                    ) : row === previewRow && column === selected ? (
                      <span className={`absolute inset-[18%] block rounded-full opacity-25 ${pieceClass[turn]}`} aria-hidden="true" />
                    ) : null}
                  </span>
                );
              })}
            </button>
          );
        })}
      </div>
    </div>
  );
}
