import type {
  ReversiDifficulty,
  ReversiRecord,
  ReversiResult,
  ReversiSettings,
} from "@/components/reversi/game/types";

const SETTINGS_KEY = "reversi-settings";
const RECORDS_KEY = "reversi-records";
const LAST_RESULT_KEY = "reversi-last-result";

export const defaultReversiSettings: ReversiSettings = {
  mode: "cpu",
  difficulty: "medium",
  color: "black",
  showHints: true,
  soundEnabled: true,
};

export const emptyReversiRecord: ReversiRecord = { wins: 0, losses: 0, draws: 0, bestMargin: null };

export type ReversiRecords = Partial<Record<ReversiDifficulty, ReversiRecord>>;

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
    // Sem storage (modo privado etc.): o jogo segue sem guardar.
  }
}

export function loadReversiSettings(): ReversiSettings {
  return { ...defaultReversiSettings, ...read<Partial<ReversiSettings>>(SETTINGS_KEY, {}) };
}

export function saveReversiSettings(settings: ReversiSettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes contra o computador, um por dificuldade. */
export function loadReversiRecords(): ReversiRecords {
  return read<ReversiRecords>(RECORDS_KEY, {});
}

export function saveReversiRecords(records: ReversiRecords) {
  write(RECORDS_KEY, records);
}

export function loadLastReversiResult() {
  return read<ReversiResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastReversiResult(result: ReversiResult) {
  write(LAST_RESULT_KEY, result);
}
