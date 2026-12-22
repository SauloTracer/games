import { isValidState } from "@/components/freecell/game/engine";
import type { FreecellRecord, FreecellResult, FreecellSavedGame, FreecellSettings } from "@/components/freecell/game/types";

const SETTINGS_KEY = "freecell-settings";
const RECORD_KEY = "freecell-record";
const LAST_RESULT_KEY = "freecell-last-result";
const CURRENT_GAME_KEY = "freecell-current-game";

export const defaultFreecellSettings: FreecellSettings = {
  soundEnabled: true,
  tapToMove: true,
  autoFoundation: true,
};

export const emptyFreecellRecord: FreecellRecord = { played: 0, wins: 0, bestTimeSeconds: null, bestMoves: null };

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

export function loadFreecellSettings(): FreecellSettings {
  return { ...defaultFreecellSettings, ...(read<Partial<FreecellSettings>>(SETTINGS_KEY) ?? {}) };
}

export function saveFreecellSettings(settings: FreecellSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadFreecellRecord(): FreecellRecord {
  return { ...emptyFreecellRecord, ...(read<Partial<FreecellRecord>>(RECORD_KEY) ?? {}) };
}

export function saveFreecellRecord(record: FreecellRecord) {
  write(RECORD_KEY, record);
}

export function loadLastFreecellResult() {
  return read<FreecellResult>(LAST_RESULT_KEY);
}

export function saveLastFreecellResult(result: FreecellResult) {
  write(LAST_RESULT_KEY, result);
}

export function loadFreecellGame(): FreecellSavedGame | null {
  const saved = read<FreecellSavedGame>(CURRENT_GAME_KEY);
  if (!saved || !isValidState(saved.state)) {
    return null;
  }
  return { state: saved.state, elapsedSeconds: Number(saved.elapsedSeconds) || 0 };
}

export function saveFreecellGame(game: FreecellSavedGame | null) {
  write(CURRENT_GAME_KEY, game);
}
