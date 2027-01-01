import { canStart, isValidState, seatsForPeople } from "@/components/ludo/game/engine";
import type { LudoRecord, LudoSettings, LudoState } from "@/components/ludo/game/types";

export const MAX_NAME_LENGTH = 14;

const SETTINGS_KEY = "ludo-settings";
const RECORD_KEY = "ludo-record";
const SAVE_KEY = "ludo-save";

export const defaultLudoSettings: LudoSettings = {
  seats: seatsForPeople(1),
  names: ["", "", "", ""],
  difficulty: "hard",
  rules: { pieces: 4, exitOn: "six", barriers: true, bonusRoll: true },
  speed: "normal",
  autoMove: true,
  soundEnabled: true,
};

export const emptyLudoRecord: LudoRecord = { wins: 0, losses: 0, streak: 0, bestStreak: 0 };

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

export function loadLudoSettings(): LudoSettings {
  const saved = (read(SETTINGS_KEY) ?? {}) as Partial<LudoSettings>;
  const seats = Array.isArray(saved.seats) && saved.seats.length === 4 && canStart(saved.seats) ? saved.seats : defaultLudoSettings.seats;
  const savedNames: unknown[] = Array.isArray(saved.names) ? saved.names : [];
  const names = defaultLudoSettings.names.map((empty, color) => {
    const name = savedNames[color];
    return typeof name === "string" ? name.slice(0, MAX_NAME_LENGTH) : empty;
  });
  return { ...defaultLudoSettings, ...saved, seats, names, rules: { ...defaultLudoSettings.rules, ...saved.rules } };
}

export const saveLudoSettings = (settings: LudoSettings) => write(SETTINGS_KEY, settings);

export function loadLudoRecord(): LudoRecord {
  return { ...emptyLudoRecord, ...((read(RECORD_KEY) ?? {}) as Partial<LudoRecord>) };
}

export const saveLudoRecord = (record: LudoRecord) => write(RECORD_KEY, record);

/** Partida em andamento: uma partida de Ludo é longa, então ela sobrevive a fechar a página. */
export function loadLudoGame(): LudoState | null {
  const saved = read(SAVE_KEY);
  return isValidState(saved) ? saved : null;
}

export const saveLudoGame = (state: LudoState | null) => write(SAVE_KEY, state);
