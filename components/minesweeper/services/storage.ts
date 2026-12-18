import type {
  MinesweeperDifficulty,
  MinesweeperRecord,
  MinesweeperResult,
  MinesweeperSettings,
} from "@/components/minesweeper/game/types";

const SETTINGS_KEY = "minesweeper-settings";
const RECORDS_KEY = "minesweeper-records";
const LAST_RESULT_KEY = "minesweeper-last-result";

export const defaultMinesweeperSettings: MinesweeperSettings = {
  difficulty: "easy",
  soundEnabled: true,
  vibrationEnabled: true,
};

export const emptyMinesweeperRecord: MinesweeperRecord = { bestTimeSeconds: null, wins: 0, played: 0 };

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
    // Sem storage (modo privado, cota cheia): o jogo segue, só não guarda.
  }
}

export function loadMinesweeperSettings(): MinesweeperSettings {
  const stored = read<Partial<MinesweeperSettings>>(SETTINGS_KEY, {});
  const settings = { ...defaultMinesweeperSettings, ...stored };
  if (!["easy", "medium", "hard"].includes(settings.difficulty)) {
    settings.difficulty = defaultMinesweeperSettings.difficulty;
  }
  return settings;
}

export function saveMinesweeperSettings(settings: MinesweeperSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadMinesweeperRecords() {
  return read<Partial<Record<MinesweeperDifficulty, MinesweeperRecord>>>(RECORDS_KEY, {});
}

export function saveMinesweeperRecords(records: Partial<Record<MinesweeperDifficulty, MinesweeperRecord>>) {
  write(RECORDS_KEY, records);
}

export function loadLastMinesweeperResult() {
  return read<MinesweeperResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastMinesweeperResult(result: MinesweeperResult) {
  write(LAST_RESULT_KEY, result);
}
