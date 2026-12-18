import { applyMove, CELLS, countDiscs, getValidMoves, opponent } from "@/components/reversi/game/engine";
import type { Board, Player, ReversiDifficulty } from "@/components/reversi/game/types";

/**
 * Peso de cada casa: cantos valem muito, as casas vizinhas aos cantos (X e C) são perigosas
 * enquanto o canto estiver vazio, bordas são boas.
 */
const WEIGHTS = [
  100, -20, 10, 5, 5, 10, -20, 100,
  -20, -50, -2, -2, -2, -2, -50, -20,
  10, -2, 1, 1, 1, 1, -2, 10,
  5, -2, 1, 0, 0, 1, -2, 5,
  5, -2, 1, 0, 0, 1, -2, 5,
  10, -2, 1, 1, 1, 1, -2, 10,
  -20, -50, -2, -2, -2, -2, -50, -20,
  100, -20, 10, 5, 5, 10, -20, 100,
];

const CORNERS = [0, 7, 56, 63];
/** Casas X/C de cada canto: perdem a penalidade quando o canto já está ocupado. */
const CORNER_NEIGHBOURS: Record<number, number[]> = {
  0: [1, 8, 9],
  7: [6, 14, 15],
  56: [48, 49, 57],
  63: [54, 55, 62],
};

function positional(board: Board, player: Player) {
  const enemy = opponent(player);
  let score = 0;
  for (let index = 0; index < CELLS; index += 1) {
    const cell = board[index];
    if (cell === 0) continue;
    score += cell === player ? WEIGHTS[index] : -WEIGHTS[index];
  }
  // Com o canto ocupado, as casas ao lado deixam de ser armadilha.
  for (const corner of CORNERS) {
    if (board[corner] === 0) continue;
    for (const index of CORNER_NEIGHBOURS[corner]) {
      const cell = board[index];
      if (cell === 0) continue;
      const correction = -WEIGHTS[index];
      score += cell === player ? correction : cell === enemy ? -correction : 0;
    }
  }
  return score;
}

function evaluate(board: Board, player: Player) {
  const enemy = opponent(player);
  const { black, white } = countDiscs(board);
  const empties = CELLS - black - white;
  const mine = player === 1 ? black : white;
  const theirs = player === 1 ? white : black;

  // Fim de jogo próximo: só a contagem de peças importa.
  if (empties <= 10) {
    return (mine - theirs) * 10 + positional(board, player) * 0.2;
  }

  const myMoves = getValidMoves(board, player).length;
  const theirMoves = getValidMoves(board, enemy).length;
  const mobility = myMoves + theirMoves === 0 ? 0 : (100 * (myMoves - theirMoves)) / (myMoves + theirMoves);
  return positional(board, player) + mobility * 0.8;
}

/** Ordena as jogadas para a poda alfa-beta cortar mais cedo: cantos primeiro, casas X por último. */
function orderMoves(moves: number[]) {
  return moves.slice().sort((a, b) => WEIGHTS[b] - WEIGHTS[a]);
}

function negamax(board: Board, player: Player, depth: number, alpha: number, beta: number, passed: boolean): number {
  const moves = getValidMoves(board, player);
  if (moves.length === 0) {
    if (passed) {
      // Ninguém joga: partida encerrada, resultado exato vale mais que qualquer heurística.
      const { black, white } = countDiscs(board);
      const diff = player === 1 ? black - white : white - black;
      return diff * 1000;
    }
    return -negamax(board, opponent(player), depth, -beta, -alpha, true);
  }
  if (depth === 0) {
    return evaluate(board, player);
  }

  let best = -Infinity;
  for (const move of orderMoves(moves)) {
    const result = applyMove(board, move, player);
    if (!result) continue;
    const score = -negamax(result.board, opponent(player), depth - 1, -beta, -alpha, false);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

function searchBest(board: Board, player: Player, moves: number[], depth: number, random: () => number) {
  let bestScore = -Infinity;
  let best: number[] = [];
  for (const move of orderMoves(moves)) {
    const result = applyMove(board, move, player);
    if (!result) continue;
    const score = -negamax(result.board, opponent(player), depth - 1, -Infinity, Infinity, false);
    if (score > bestScore) {
      bestScore = score;
      best = [move];
    } else if (score === bestScore) {
      best.push(move);
    }
  }
  return best[Math.floor(random() * best.length)] ?? moves[0];
}

/**
 * Escolhe a jogada do computador.
 * - Fácil: guloso (vira mais peças), com bastante acaso e sem noção de cantos.
 * - Médio: olha 2 lances à frente com pesos de posição; às vezes erra de propósito.
 * - Difícil: alfa-beta com pesos, mobilidade e fim de jogo exato nas últimas casas.
 */
export function chooseMove(board: Board, player: Player, difficulty: ReversiDifficulty, random: () => number = Math.random) {
  const moves = getValidMoves(board, player);
  if (moves.length === 0) {
    return null;
  }

  if (difficulty === "easy") {
    if (random() < 0.5) {
      return moves[Math.floor(random() * moves.length)];
    }
    let best = moves[0];
    let bestFlips = -1;
    for (const move of moves) {
      const flips = applyMove(board, move, player)?.flipped.length ?? 0;
      if (flips > bestFlips || (flips === bestFlips && random() < 0.5)) {
        best = move;
        bestFlips = flips;
      }
    }
    return best;
  }

  if (difficulty === "medium") {
    if (random() < 0.15) {
      return moves[Math.floor(random() * moves.length)];
    }
    return searchBest(board, player, moves, 2, random);
  }

  const { black, white } = countDiscs(board);
  const empties = CELLS - black - white;
  const depth = empties <= 10 ? empties : 5;
  return searchBest(board, player, moves, depth, random);
}
