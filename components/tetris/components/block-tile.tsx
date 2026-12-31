import { TETROMINO_COLORS, TETROMINO_SYMBOLS, TILE_INK } from "@/components/tetris/game/tetrominos";
import type { TetrominoType } from "@/components/tetris/game/types";

/** Uma casa de peça nas prévias, com a mesma cor e o mesmo símbolo do tabuleiro. */
export function BlockTile({ type, className }: { type: TetrominoType; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 10" className={className}>
      <rect width="10" height="10" rx="3" fill={TETROMINO_COLORS[type]} />
      <path d={TETROMINO_SYMBOLS[type]} fill={TILE_INK} />
    </svg>
  );
}
