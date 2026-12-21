import {
  BASE,
  capturesAt,
  COLORS,
  destination,
  HOME,
  isSafeCell,
  LAST_TRACK,
  legalMoves,
  TRACK_LENGTH,
  startCell,
  trackCell,
} from "@/components/ludo/game/engine";
import type { LudoColor, LudoDifficulty, LudoState } from "@/components/ludo/game/types";

/** Quantas peças adversárias alcançam esta posição com um único dado. */
function threats(state: LudoState, color: LudoColor, progress: number, ownCompany: number) {
  const cell = trackCell(color, progress);
  if (cell === null || isSafeCell(cell) || (state.rules.barriers && ownCompany > 0)) {
    return 0;
  }
  let count = 0;
  COLORS.forEach((other) => {
    if (other === color) return;
    state.pieces[other].forEach((piece) => {
      if (piece < 0 || piece > LAST_TRACK) return;
      const distance = (cell - (startCell(other) + piece) + TRACK_LENGTH * 2) % TRACK_LENGTH;
      if (distance >= 1 && distance <= 6 && piece + distance <= LAST_TRACK) count += 1;
    });
  });
  return count;
}

function scoreMove(state: LudoState, index: number) {
  const { turn, dice } = state;
  const own = state.pieces[turn];
  const from = own[index];
  const to = destination(state, turn, index, dice!)!;
  const companyAt = (progress: number) =>
    progress > BASE && progress < HOME ? own.filter((piece, other) => other !== index && piece === progress).length : 0;

  let score = to / 10;
  capturesAt(state, turn, to).forEach((victim) => {
    score += 30 + victim.progress;
  });
  if (from === BASE) score += 28;
  if (to === HOME) score += 25;
  else if (to > LAST_TRACK && from <= LAST_TRACK) score += 18;

  // O que se arrisca é o caminho já andado: perder uma peça adiantada custa mais.
  score -= threats(state, turn, to, companyAt(to)) * (6 + to * 0.45);
  score += threats(state, turn, from, companyAt(from)) * (6 + from * 0.45);

  const landing = trackCell(turn, to);
  if (landing !== null && isSafeCell(landing)) score += 7;
  if (landing !== null && state.rules.barriers && companyAt(to) === 1) score += 8;
  if (from >= 0 && from <= LAST_TRACK && isSafeCell(trackCell(turn, from)!)) score -= 5;
  return score;
}

export function chooseCpuMove(state: LudoState, difficulty: LudoDifficulty, random: () => number = Math.random) {
  const moves = legalMoves(state);
  // No Fácil, o computador joga sem pensar em boa parte das vezes.
  if (moves.length === 1 || (difficulty === "easy" && random() < 0.7)) {
    return moves[Math.floor(random() * moves.length)];
  }
  return moves.reduce((best, move) => (scoreMove(state, move) > scoreMove(state, best) ? move : best), moves[0]);
}
