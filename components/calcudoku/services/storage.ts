import type {
  CalcudokuDifficulty,
  CalcudokuRecord,
  CalcudokuResult,
  CalcudokuSettings,
} from "@/components/calcudoku/game/types";

const SETTINGS_KEY = "calcudoku-settings";
const RECORDS_KEY = "calcudoku-records";
const LAST_RESULT_KEY = "calcudoku-last-result";

export const defaultCalcudokuSettings: CalcudokuSettings = {
  difficulty: "easy",
  showConflicts: true,
  soundEnabled: true,
};

export type CalcudokuRecords = Partial<Record<CalcudokuDifficulty, CalcudokuRecord>>;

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

export function loadCalcudokuSettings(): CalcudokuSettings {
  return { ...defaultCalcudokuSettings, ...read<Partial<CalcudokuSettings>>(SETTINGS_KEY, {}) };
}

export function saveCalcudokuSettings(settings: CalcudokuSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadCalcudokuRecords(): CalcudokuRecords {
  return read<CalcudokuRecords>(RECORDS_KEY, {});
}

export function saveCalcudokuRecords(records: CalcudokuRecords) {
  write(RECORDS_KEY, records);
}

export function loadLastCalcudokuResult() {
  return read<CalcudokuResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastCalcudokuResult(result: CalcudokuResult) {
  write(LAST_RESULT_KEY, result);
}
