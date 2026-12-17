import { isValidState } from "@/components/2048/game/engine";
import type { BoardState, Game2048Record, Game2048Result, Game2048Settings } from "@/components/2048/game/types";

const SETTINGS_KEY = "2048-settings";
const RECORDS_KEY = "2048-records";
const LAST_RESULT_KEY = "2048-last-result";
const SAVE_KEY = "2048-save";

export const defaultGame2048Settings: Game2048Settings = {
  boardSize: 4,
  soundEnabled: true,
  animationsEnabled: true,
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não fica salvo.
  }
}

export function loadGame2048Settings(): Game2048Settings {
  const loaded = { ...defaultGame2048Settings, ...read<Partial<Game2048Settings>>(SETTINGS_KEY, {}) };
  const size = Number(loaded.boardSize);
  return { ...loaded, boardSize: Number.isInteger(size) && size >= 3 && size <= 6 ? size : 4 };
}

export function saveGame2048Settings(settings: Game2048Settings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes por tamanho de tabuleiro ("4x4" → { bestScore, bestTile }). */
export function loadGame2048Records() {
  return read<Record<string, Game2048Record>>(RECORDS_KEY, {});
}

export function saveGame2048Records(records: Record<string, Game2048Record>) {
  write(RECORDS_KEY, records);
}

/** Maior pontuação em qualquer tamanho (usada fora da página do jogo). */
export function loadBest2048Score() {
  return Object.values(loadGame2048Records()).reduce((best, record) => Math.max(best, record?.bestScore ?? 0), 0);
}

export function loadLastGame2048Result() {
  return read<Game2048Result | null>(LAST_RESULT_KEY, null);
}

export function saveLastGame2048Result(result: Game2048Result) {
  write(LAST_RESULT_KEY, result);
}

/** Partida em andamento, para continuar depois de recarregar a página. */
export function loadGame2048Save(): BoardState | null {
  const saved = read<unknown>(SAVE_KEY, null);
  return isValidState(saved) ? { ...saved, ghosts: [] } : null;
}

export function saveGame2048Save(state: BoardState | null) {
  write(SAVE_KEY, state ? { ...state, ghosts: [] } : null);
}
