import { isValidState } from "@/components/solitaire/game/engine";
import type {
  DrawCount,
  SolitaireRecord,
  SolitaireResult,
  SolitaireSavedGame,
  SolitaireSettings,
} from "@/components/solitaire/game/types";

const SETTINGS_KEY = "solitaire-settings";
const RECORDS_KEY = "solitaire-records";
const LAST_RESULT_KEY = "solitaire-last-result";
const CURRENT_GAME_KEY = "solitaire-current-game";

export const defaultSolitaireSettings: SolitaireSettings = {
  drawCount: 1,
  soundEnabled: true,
  tapToMove: true,
};

export const emptySolitaireRecord: SolitaireRecord = { played: 0, wins: 0, bestTimeSeconds: null, bestMoves: null };

/** Chave dos recordes: cada modo (virar 1 ou 3 cartas) tem os seus. */
export function recordKey(drawCount: DrawCount) {
  return `draw-${drawCount}`;
}

function read<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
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
    // Sem storage (modo privado, cota cheia): o jogo segue, só não guarda.
  }
}

export function loadSolitaireSettings(): SolitaireSettings {
  const saved = read<Partial<SolitaireSettings>>(SETTINGS_KEY);
  const settings = { ...defaultSolitaireSettings, ...(saved ?? {}) };
  return { ...settings, drawCount: settings.drawCount === 3 ? 3 : 1 };
}

export function saveSolitaireSettings(settings: SolitaireSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadSolitaireRecords() {
  return read<Record<string, SolitaireRecord>>(RECORDS_KEY) ?? {};
}

export function saveSolitaireRecords(records: Record<string, SolitaireRecord>) {
  write(RECORDS_KEY, records);
}

export function loadLastSolitaireResult() {
  return read<SolitaireResult>(LAST_RESULT_KEY);
}

export function saveLastSolitaireResult(result: SolitaireResult) {
  write(LAST_RESULT_KEY, result);
}

export function loadSolitaireGame(): SolitaireSavedGame | null {
  const saved = read<SolitaireSavedGame>(CURRENT_GAME_KEY);
  if (!saved || !isValidState(saved.state)) {
    return null;
  }
  return { state: saved.state, elapsedSeconds: Number(saved.elapsedSeconds) || 0 };
}

export function saveSolitaireGame(game: SolitaireSavedGame | null) {
  write(CURRENT_GAME_KEY, game);
}
