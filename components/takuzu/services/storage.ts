import type { TakuzuRecord, TakuzuResult, TakuzuSave, TakuzuSettings } from "@/components/takuzu/game/types";

const SETTINGS_KEY = "takuzu-settings";
const RECORDS_KEY = "takuzu-records";
const LAST_RESULT_KEY = "takuzu-last-result";
const SAVE_KEY = "takuzu-save";

export const defaultTakuzuSettings: TakuzuSettings = {
  boardSize: 6,
  difficulty: "easy",
  soundEnabled: true,
  showErrors: true,
};

/** Chave dos recordes: tamanho e dificuldade (ex.: "8x8-medium"). */
export function takuzuRecordKey(boardSize: number, difficulty: string) {
  return `${boardSize}x${boardSize}-${difficulty}`;
}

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
    // Sem storage: o jogo funciona igual, só não guarda nada.
  }
}

export function loadTakuzuSettings(): TakuzuSettings {
  return { ...defaultTakuzuSettings, ...read<Partial<TakuzuSettings>>(SETTINGS_KEY, {}) };
}

export function saveTakuzuSettings(settings: TakuzuSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadTakuzuRecords() {
  return read<Record<string, TakuzuRecord>>(RECORDS_KEY, {});
}

export function saveTakuzuRecords(records: Record<string, TakuzuRecord>) {
  write(RECORDS_KEY, records);
}

export function loadLastTakuzuResult() {
  return read<TakuzuResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastTakuzuResult(result: TakuzuResult) {
  write(LAST_RESULT_KEY, result);
}

export function loadTakuzuSave() {
  const save = read<TakuzuSave | null>(SAVE_KEY, null);
  if (!save?.puzzle || !Array.isArray(save.cells) || save.cells.length !== save.puzzle.size ** 2) {
    return null;
  }
  return save;
}

export function saveTakuzuSave(save: TakuzuSave | null) {
  write(SAVE_KEY, save);
}
