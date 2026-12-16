"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { drawOrder } from "@/components/mahjong/game/engine";
import { layoutBounds } from "@/components/mahjong/game/layouts";
import type { MahjongFace, MahjongTile, TileSlot } from "@/components/mahjong/game/types";
import { faceLabel, MahjongTileFace } from "@/components/mahjong/components/mahjong-tile-face";

/** Proporção da peça (altura / largura). */
const TILE_RATIO = 1.3;
/** Espessura da peça (e deslocamento de cada camada), como fração de meia peça. */
const DEPTH_RATIO = 0.24;
/** Meia peça nunca passa disto, para as montagens pequenas não ficarem gigantes. */
const MAX_HALF = 30;

type MahjongBoardProps = {
  /** Todas as posições da montagem: definem o tamanho da mesa, mesmo depois de tirar peças. */
  slots: TileSlot[];
  tiles: MahjongTile[];
  freeIds: Set<number>;
  selectedId: number | null;
  hintIds: number[];
  highlightFree: boolean;
  suitNames: Record<MahjongFace["suit"], string>;
  blockedLabel: string;
  boardLabel: string;
  onSelect: (id: number) => void;
};

export function MahjongBoard({
  slots,
  tiles,
  freeIds,
  selectedId,
  hintIds,
  highlightFree,
  suitNames,
  blockedLabel,
  boardLabel,
  onSelect,
}: MahjongBoardProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const bounds = useMemo(() => layoutBounds(slots), [slots]);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) {
      return;
    }
    const update = () => setWidth(element.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const half = Math.min(MAX_HALF, width / (bounds.width + (bounds.depth + 1) * DEPTH_RATIO));
  const halfY = half * TILE_RATIO;
  const depth = half * DEPTH_RATIO;
  const boardWidth = bounds.width * half + bounds.depth * depth + depth;
  const boardHeight = bounds.height * halfY + bounds.depth * depth + depth;
  const ordered = useMemo(() => drawOrder(tiles), [tiles]);
  const top = bounds.depth - 1;

  return (
    <div ref={wrapperRef} className="w-full">
      {half > 0 ? (
        <div
          role="group"
          aria-label={boardLabel}
          className="relative mx-auto select-none"
          style={{ width: boardWidth, height: boardHeight, touchAction: "manipulation" }}
        >
          {ordered.map((tile) => {
            const free = freeIds.has(tile.id);
            const selected = tile.id === selectedId;
            const hinted = hintIds.includes(tile.id);
            const dim = highlightFree && !free;
            const lift = (top - tile.z) * depth;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => onSelect(tile.id)}
                aria-pressed={selected}
                aria-label={`${faceLabel(tile.face, suitNames)}${free ? "" : `, ${blockedLabel}`}`}
                className={[
                  "absolute rounded-[12%/9%] border transition-[background-color,transform] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
                  selected
                    ? "-translate-y-[3px] border-mahjong-ink bg-mahjong-soft"
                    : hinted
                      ? "animate-pulse border-sudoku-ink bg-sudoku-soft"
                      : dim
                        ? "cursor-default border-[#D9CEB5] bg-[#ECE5D6]"
                        : "border-[#D9CEB5] bg-[#FFFDF6] hover:bg-mahjong-soft",
                ].join(" ")}
                style={{
                  left: tile.x * half + lift,
                  top: tile.y * halfY + lift,
                  width: half * 2,
                  height: halfY * 2,
                  boxShadow: `${depth * 0.5}px ${depth * 0.5}px 0 #E6D9BC, ${depth}px ${depth}px 0 #B9A57E, ${depth}px ${depth}px ${depth * 1.6}px rgba(22,35,63,0.18)`,
                }}
              >
                <span className={`absolute inset-[6%] ${dim ? "opacity-50" : ""}`}>
                  <MahjongTileFace face={tile.face} />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div style={{ aspectRatio: `${bounds.width} / ${bounds.height * TILE_RATIO}` }} />
      )}
    </div>
  );
}
