import type { FloodLevelId, FloodRecord, FloodResult, FloodSettings } from "@/components/flood/game/types";

const SETTINGS_KEY = "flood-settings";
const RECORDS_KEY = "flood-records";
const LAST_RESULT_KEY = "flood-last-result";

export const defaultFloodSettings: FloodSettings = {
  level: "medium",
  soundEnabled: true,
  animationsEnabled: true,
  symbolsEnabled: false,
};

export const emptyFloodRecord: FloodRecord = { bestMoves: null, bestTimeSeconds: null, wins: 0 };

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
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não lembra.
  }
}

export function loadFloodSettings(): FloodSettings {
  return { ...defaultFloodSettings, ...read<Partial<FloodSettings>>(SETTINGS_KEY, {}) };
}

export function saveFloodSettings(settings: FloodSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadFloodRecords() {
  return read<Partial<Record<FloodLevelId, FloodRecord>>>(RECORDS_KEY, {});
}

export function saveFloodRecords(records: Partial<Record<FloodLevelId, FloodRecord>>) {
  write(RECORDS_KEY, records);
}

export function loadLastFloodResult() {
  return read<FloodResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastFloodResult(result: FloodResult) {
  write(LAST_RESULT_KEY, result);
}
