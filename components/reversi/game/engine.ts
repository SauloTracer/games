import type { Board, Disc, Player } from "@/components/reversi/game/types";

export const SIZE = 8;
export const CELLS = SIZE * SIZE;

const DIRECTIONS: Array<[number, number]> = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export function opponent(player: Player): Player {
  return player === 1 ? 2 : 1;
}

/** Posição inicial: quatro peças no centro, brancas em d4/e5 e pretas em e4/d5. Pretas começam. */
export function createInitialBoard(): Board {
  const board: Board = Array<Disc>(CELLS).fill(0);
  board[3 * SIZE + 3] = 2;
  board[4 * SIZE + 4] = 2;
  board[3 * SIZE + 4] = 1;
  board[4 * SIZE + 3] = 1;
  return board;
}

/** Peças que seriam viradas se `player` jogasse em `index` (vazio se a jogada é inválida). */
export function getFlips(board: Board, index: number, player: Player): number[] {
  if (board[index] !== 0) {
    return [];
  }
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const enemy = opponent(player);
  const flips: number[] = [];

  for (const [dr, dc] of DIRECTIONS) {
    const line: number[] = [];
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r * SIZE + c] === enemy) {
      line.push(r * SIZE + c);
      r += dr;
      c += dc;
    }
    if (line.length > 0 && r >= 0 && r < SIZE && c >= 0 && c < SIZE && board[r * SIZE + c] === player) {
      flips.push(...line);
    }
  }

  return flips;
}

export function getValidMoves(board: Board, player: Player): number[] {
  const moves: number[] = [];
  for (let index = 0; index < CELLS; index += 1) {
    if (board[index] === 0 && getFlips(board, index, player).length > 0) {
      moves.push(index);
    }
  }
  return moves;
}

/** Aplica a jogada e devolve o novo tabuleiro e as peças viradas, ou null se for inválida. */
export function applyMove(board: Board, index: number, player: Player): { board: Board; flipped: number[] } | null {
  const flipped = getFlips(board, index, player);
  if (flipped.length === 0) {
    return null;
  }
  const next = board.slice() as Board;
  next[index] = player;
  for (const cell of flipped) {
    next[cell] = player;
  }
  return { board: next, flipped };
}

export function countDiscs(board: Board) {
  let black = 0;
  let white = 0;
  for (const cell of board) {
    if (cell === 1) black += 1;
    else if (cell === 2) white += 1;
  }
  return { black, white };
}

/**
 * Decide de quem é a vez depois de `justPlayed` jogar: o adversário, se tiver jogada;
 * senão o mesmo jogador de novo (o adversário passa); se ninguém puder, a partida acaba (null).
 */
export function nextTurn(board: Board, justPlayed: Player): { turn: Player | null; passed: boolean } {
  const other = opponent(justPlayed);
  if (getValidMoves(board, other).length > 0) {
    return { turn: other, passed: false };
  }
  if (getValidMoves(board, justPlayed).length > 0) {
    return { turn: justPlayed, passed: true };
  }
  return { turn: null, passed: false };
}

export function winnerOf(board: Board): Player | 0 {
  const { black, white } = countDiscs(board);
  return black > white ? 1 : white > black ? 2 : 0;
}

/** Nome da casa na notação usual: colunas a–h, linhas 1–8. */
export function cellName(index: number) {
  return `${"abcdefgh"[index % SIZE]}${Math.floor(index / SIZE) + 1}`;
}
