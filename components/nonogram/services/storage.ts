import type {
  NonogramRecord,
  NonogramResult,
  NonogramSave,
  NonogramSettings,
} from "@/components/nonogram/game/types";
import { NONOGRAM_SIZES } from "@/components/nonogram/game/engine";

const SETTINGS_KEY = "nonogram-settings";
const RECORDS_KEY = "nonogram-records";
const LAST_RESULT_KEY = "nonogram-last-result";
const SAVE_KEY = "nonogram-save";
/** Datas (AAAA-MM-DD) dos desafios do dia já resolvidos. */
const DAILY_KEY = "nonogram-daily";

export const defaultNonogramSettings: NonogramSettings = {
  size: 10,
  soundEnabled: true,
  showMistakes: false,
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

export function loadNonogramSettings(): NonogramSettings {
  const loaded = { ...defaultNonogramSettings, ...read<Partial<NonogramSettings>>(SETTINGS_KEY, {}) };
  return NONOGRAM_SIZES.includes(loaded.size) ? loaded : { ...loaded, size: defaultNonogramSettings.size };
}

export function saveNonogramSettings(settings: NonogramSettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes por tamanho ("10x10"). */
export function loadNonogramRecords() {
  return read<Record<string, NonogramRecord>>(RECORDS_KEY, {});
}

export function saveNonogramRecords(records: Record<string, NonogramRecord>) {
  write(RECORDS_KEY, records);
}

export function loadLastNonogramResult() {
  return read<NonogramResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastNonogramResult(result: NonogramResult) {
  write(LAST_RESULT_KEY, result);
}

export function loadNonogramSave() {
  const save = read<NonogramSave | null>(SAVE_KEY, null);
  if (!save || !NONOGRAM_SIZES.includes(save.size) || save.cells?.length !== save.size * save.size) {
    return null;
  }
  return save;
}

export function saveNonogramGame(save: NonogramSave | null) {
  write(SAVE_KEY, save);
}

export function loadSolvedDailies() {
  return read<string[]>(DAILY_KEY, []);
}

export function markDailySolved(date: string) {
  const solved = loadSolvedDailies().filter((value) => value !== date);
  // Guarda só os últimos 60 dias.
  write(DAILY_KEY, [...solved, date].slice(-60));
}
