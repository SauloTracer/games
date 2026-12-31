import type { PieceMatrix, TetrominoType } from "@/components/tetris/game/types";

// Visual próprio do Puzzled: cores e símbolos escolhidos para não repetir os de outros jogos do gênero.
export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: "#F2806B",
  O: "#7FCFAE",
  T: "#F6BD4B",
  S: "#BBA8F2",
  Z: "#86C5EC",
  J: "#F4A3C4",
  L: "#CDB48A",
};

export const TILE_INK = "#16233F";

/** Símbolo de cada peça em uma casa de 10x10 (também ajuda quem confunde as cores). */
export const TETROMINO_SYMBOLS: Record<TetrominoType, string> = {
  I: "M3 4.2h4v1.6h-4z",
  O: "M5 3.2a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6z",
  T: "M5 3l2.2 3.8h-4.4z",
  S: "M5 2.7l2.3 2.3l-2.3 2.3l-2.3-2.3z",
  Z: "M4.3 3h1.4v1.3h1.3v1.4h-1.3v1.3h-1.4v-1.3h-1.3v-1.4h1.3z",
  J: "M3.4 3.4h3.2v3.2h-3.2z",
  L: "M3.6 4a1 1 0 1 0 0 2a1 1 0 1 0 0-2zM6.4 4a1 1 0 1 0 0 2a1 1 0 1 0 0-2z",
};

export const TETROMINO_MATRICES: Record<TetrominoType, PieceMatrix> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

export function rotateMatrix(matrix: PieceMatrix): PieceMatrix {
  const size = matrix.length;
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => matrix[size - 1 - column]?.[row] ?? 0),
  );
}

export function getPieceMatrix(type: TetrominoType, rotation = 0) {
  let matrix = TETROMINO_MATRICES[type].map((row) => [...row]);
  for (let step = 0; step < (rotation % 4 + 4) % 4; step += 1) {
    matrix = rotateMatrix(matrix);
  }
  return matrix;
}

