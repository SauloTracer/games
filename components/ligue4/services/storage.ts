import type { Ligue4Difficulty, Ligue4Record, Ligue4Result, Ligue4Settings } from "@/components/ligue4/game/types";

// As chaves mantêm o nome antigo do jogo para não perder os recordes já salvos.
const SETTINGS_KEY = "ligue4-settings";
const RECORDS_KEY = "ligue4-records";
const LAST_RESULT_KEY = "ligue4-last-result";

export const defaultLigue4Settings: Ligue4Settings = {
  mode: "cpu",
  difficulty: "medium",
  starter: "alternate",
  soundEnabled: true,
  animationsEnabled: true,
};

export const emptyLigue4Record: Ligue4Record = {
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  bestStreak: 0,
  fastestWin: null,
};

export type Ligue4Records = Partial<Record<Ligue4Difficulty, Ligue4Record>>;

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
    // Sem storage: o jogo continua, só não lembra.
  }
}

export function loadLigue4Settings(): Ligue4Settings {
  return { ...defaultLigue4Settings, ...read<Partial<Ligue4Settings>>(SETTINGS_KEY, {}) };
}

export function saveLigue4Settings(settings: Ligue4Settings) {
  write(SETTINGS_KEY, settings);
}

export function loadLigue4Records(): Ligue4Records {
  return read<Ligue4Records>(RECORDS_KEY, {});
}

export function saveLigue4Records(records: Ligue4Records) {
  write(RECORDS_KEY, records);
}

export function loadLastLigue4Result() {
  return read<Ligue4Result | null>(LAST_RESULT_KEY, null);
}

export function saveLastLigue4Result(result: Ligue4Result) {
  write(LAST_RESULT_KEY, result);
}
