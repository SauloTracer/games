import type { LudoColor, LudoRules, LudoSeat, LudoState } from "@/components/ludo/game/types";

export const COLORS: LudoColor[] = [0, 1, 2, 3];
export const TRACK_LENGTH = 52;
export const BASE = -1;
/** Última casa da trilha comum antes de entrar no corredor da própria cor. */
export const LAST_TRACK = 50;
export const HOME = 56;

const START_OFFSET = 13;
/** Saídas e estrelas: ninguém é capturado nelas. */
const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

export const startCell = (color: LudoColor) => color * START_OFFSET;
export const isSafeCell = (cell: number) => SAFE_CELLS.has(cell);

/** Casa da trilha comum (0 a 51) em que a peça está, ou null se estiver na base, no corredor ou no centro. */
export function trackCell(color: LudoColor, progress: number) {
  return progress >= 0 && progress <= LAST_TRACK ? (startCell(color) + progress) % TRACK_LENGTH : null;
}

export const isPlaying = (state: LudoState, color: LudoColor) => state.seats[color] !== "empty";
export const isFinished = (state: LudoState, color: LudoColor) => state.pieces[color].every((piece) => piece === HOME);

export function canStart(seats: LudoSeat[]) {
  return seats.includes("human") && seats.filter((seat) => seat !== "empty").length >= 2;
}

/** Lugares sugeridos para cada quantidade de pessoas (dois jogadores ficam em cantos opostos). */
export function seatsForPeople(people: number): LudoSeat[] {
  if (people === 1) return ["human", "cpu", "cpu", "cpu"];
  if (people === 2) return ["human", "empty", "human", "empty"];
  if (people === 3) return ["human", "human", "human", "empty"];
  return ["human", "human", "human", "human"];
}

export function createGame(seats: LudoSeat[], rules: LudoRules, random: () => number = Math.random): LudoState {
  const active = COLORS.filter((color) => seats[color] !== "empty");
  return {
    seats: [...seats],
    rules: { ...rules },
    pieces: COLORS.map((color) => (seats[color] === "empty" ? [] : Array<number>(rules.pieces).fill(BASE))),
    turn: active[Math.floor(random() * active.length)],
    phase: "roll",
    dice: null,
    sixes: 0,
    ranking: [],
    event: null,
    rolls: 0,
  };
}

/** Dado sem viés: sorteia bytes e descarta os que sobram além de um múltiplo de 6. */
export function randomDie() {
  if (typeof crypto === "undefined" || !crypto.getRandomValues) {
    return Math.floor(Math.random() * 6) + 1;
  }
  const byte = new Uint8Array(1);
  do {
    crypto.getRandomValues(byte);
  } while (byte[0] >= 252);
  return (byte[0] % 6) + 1;
}

const canExit = (rules: LudoRules, dice: number) => dice === 6 || (rules.exitOn === "oneOrSix" && dice === 1);

/** Existe barreira de outra cor nesta casa da trilha? Casas seguras são de todos e nunca fecham. */
function isBlocked(state: LudoState, color: LudoColor, cell: number) {
  if (!state.rules.barriers || isSafeCell(cell)) {
    return false;
  }
  return COLORS.some(
    (other) => other !== color && state.pieces[other].filter((piece) => trackCell(other, piece) === cell).length >= 2,
  );
}

/** Onde a peça para com este dado, ou null se ela não pode se mexer. */
export function destination(state: LudoState, color: LudoColor, piece: number, dice: number): number | null {
  const from = state.pieces[color][piece];
  if (from === HOME) {
    return null;
  }
  if (from === BASE) {
    return canExit(state.rules, dice) ? 0 : null;
  }
  const to = from + dice;
  if (to > HOME) {
    return null;
  }
  for (let step = from + 1; step <= to; step += 1) {
    const cell = trackCell(color, step);
    if (cell !== null && isBlocked(state, color, cell)) {
      return null;
    }
  }
  return to;
}

/** Índices das peças que o jogador da vez pode mover com o dado atual. */
export function legalMoves(state: LudoState): number[] {
  const { dice, turn } = state;
  if (state.phase !== "move" || dice === null) {
    return [];
  }
  return state.pieces[turn].map((_, index) => index).filter((index) => destination(state, turn, index, dice) !== null);
}

function nextTurn(state: LudoState): LudoState {
  let turn = state.turn;
  do {
    turn = ((turn + 1) % 4) as LudoColor;
  } while (!isPlaying(state, turn) || isFinished(state, turn));
  return { ...state, turn, phase: "roll", sixes: 0 };
}

export function rollDice(state: LudoState, dice: number): LudoState {
  if (state.phase !== "roll") {
    return state;
  }
  const sixes = dice === 6 ? state.sixes + 1 : 0;
  const rolled: LudoState = { ...state, dice, sixes, phase: "move", event: null, rolls: state.rolls + 1 };
  if (sixes === 3) {
    return { ...rolled, phase: "pass", event: { type: "threeSixes", color: state.turn } };
  }
  if (!legalMoves(rolled).length) {
    return { ...rolled, phase: "pass", event: { type: "noMove", color: state.turn } };
  }
  return rolled;
}

/** Encerra uma jogada sem movimento. Um 6 sem saída ainda dá direito a jogar de novo. */
export function passTurn(state: LudoState): LudoState {
  if (state.phase !== "pass") {
    return state;
  }
  return state.dice === 6 && state.sixes < 3 ? { ...state, phase: "roll" } : nextTurn(state);
}

/** Peças de outras cores que seriam capturadas se `color` parasse em `progress`. */
export function capturesAt(state: LudoState, color: LudoColor, progress: number) {
  const cell = trackCell(color, progress);
  if (cell === null || isSafeCell(cell)) {
    return [];
  }
  return COLORS.filter((other) => other !== color).flatMap((other) =>
    state.pieces[other]
      .map((piece, index) => ({ color: other, index, progress: piece }))
      .filter((piece) => trackCell(other, piece.progress) === cell),
  );
}

export function applyMove(state: LudoState, piece: number): LudoState {
  const { dice, turn } = state;
  if (state.phase !== "move" || dice === null) {
    return state;
  }
  const to = destination(state, turn, piece, dice);
  if (to === null) {
    return state;
  }
  const from = state.pieces[turn][piece];
  const captured = capturesAt(state, turn, to);
  const pieces = state.pieces.map((list) => [...list]);
  pieces[turn][piece] = to;
  captured.forEach((victim) => {
    pieces[victim.color][victim.index] = BASE;
  });

  const moved: LudoState = {
    ...state,
    pieces,
    event: captured.length
      ? { type: "capture", color: turn, victim: captured[0].color }
      : to === HOME
        ? { type: "home", color: turn }
        : from === BASE
          ? { type: "exit", color: turn }
          : null,
  };

  if (isFinished(moved, turn)) {
    const ranking = [...state.ranking, turn];
    const remaining = COLORS.filter((color) => isPlaying(state, color) && !ranking.includes(color));
    const finished: LudoState = {
      ...moved,
      ranking: remaining.length === 1 ? [...ranking, remaining[0]] : ranking,
      event: { type: "finished", color: turn },
    };
    // A partida para no primeiro vencedor e quando só sobra um; no meio disso, segue sozinha.
    return ranking.length === 1 || remaining.length === 1 ? { ...finished, phase: "over" } : nextTurn(finished);
  }

  const again = dice === 6 || (state.rules.bonusRoll && (captured.length > 0 || to === HOME));
  return again ? { ...moved, phase: "roll" } : nextTurn(moved);
}

/** Depois do primeiro vencedor, ainda há disputa pelas outras colocações? */
export function canContinue(state: LudoState) {
  return state.phase === "over" && COLORS.filter((color) => isPlaying(state, color) && !state.ranking.includes(color)).length >= 2;
}

export function continueGame(state: LudoState): LudoState {
  return canContinue(state) ? nextTurn(state) : state;
}

/** Confere um estado lido do localStorage antes de retomar a partida. */
export function isValidState(value: unknown): value is LudoState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const state = value as LudoState;
  const isColor = (color: unknown) => COLORS.includes(color as LudoColor);
  return (
    Array.isArray(state.seats) &&
    state.seats.length === 4 &&
    state.seats.every((seat) => ["human", "cpu", "empty"].includes(seat)) &&
    canStart(state.seats) &&
    Boolean(state.rules) &&
    (state.rules.pieces === 2 || state.rules.pieces === 4) &&
    Array.isArray(state.pieces) &&
    state.pieces.length === 4 &&
    state.pieces.every(
      (list, color) =>
        Array.isArray(list) &&
        list.length === (state.seats[color] === "empty" ? 0 : state.rules.pieces) &&
        list.every((piece) => Number.isInteger(piece) && piece >= BASE && piece <= HOME),
    ) &&
    isColor(state.turn) &&
    state.seats[state.turn] !== "empty" &&
    !isFinished(state, state.turn) &&
    ["roll", "move", "pass"].includes(state.phase) &&
    (state.phase === "roll" || (Number.isInteger(state.dice) && state.dice! >= 1 && state.dice! <= 6)) &&
    (state.phase !== "move" || legalMoves(state).length > 0) &&
    Number.isInteger(state.sixes) &&
    Number.isInteger(state.rolls) &&
    Array.isArray(state.ranking) &&
    state.ranking.every(isColor)
  );
}
