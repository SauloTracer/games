import { isValidState, MAX_OPPONENTS, MIN_OPPONENTS } from "@/components/poker/game/engine";
import type { PokerRecord, PokerSettings, PokerState } from "@/components/poker/game/types";

const SETTINGS_KEY = "poker-settings";
const RECORD_KEY = "poker-record";
const SAVE_KEY = "poker-save";

export const defaultPokerSettings: PokerSettings = {
  opponents: 3,
  difficulty: "medium",
  blindPace: "normal",
  speed: "normal",
  showHandName: true,
  soundEnabled: true,
};

export const emptyPokerRecord: PokerRecord = { wins: 0, losses: 0, streak: 0, bestStreak: 0, biggestPot: 0 };

function read(key: string): unknown {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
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

export function loadPokerSettings(): PokerSettings {
  const saved = (read(SETTINGS_KEY) ?? {}) as Partial<PokerSettings>;
  const count = Number(saved.opponents);
  const opponents = count >= MIN_OPPONENTS && count <= MAX_OPPONENTS ? Math.floor(count) : defaultPokerSettings.opponents;
  return { ...defaultPokerSettings, ...saved, opponents };
}

export const savePokerSettings = (settings: PokerSettings) => write(SETTINGS_KEY, settings);

export function loadPokerRecord(): PokerRecord {
  return { ...emptyPokerRecord, ...((read(RECORD_KEY) ?? {}) as Partial<PokerRecord>) };
}

export const savePokerRecord = (record: PokerRecord) => write(RECORD_KEY, record);

/** Partida em andamento: sobrevive a fechar a página, inclusive no meio de uma mão. */
export function loadPokerGame(): PokerState | null {
  const saved = read(SAVE_KEY);
  return isValidState(saved) ? saved : null;
}

export const savePokerGame = (state: PokerState | null) => write(SAVE_KEY, state);
