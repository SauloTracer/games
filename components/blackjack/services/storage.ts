import { isValidState, START_CHIPS } from "@/components/blackjack/game/engine";
import type { BlackjackRecord, BlackjackSettings, BlackjackState } from "@/components/blackjack/game/types";

const SETTINGS_KEY = "blackjack-settings";
const RECORD_KEY = "blackjack-record";
const SAVE_KEY = "blackjack-save";

export const defaultBlackjackSettings: BlackjackSettings = {
  rules: { decks: 6, hitSoft17: false },
  speed: "normal",
  soundEnabled: true,
};

export const emptyBlackjackRecord: BlackjackRecord = {
  rounds: 0,
  wins: 0,
  losses: 0,
  pushes: 0,
  blackjacks: 0,
  streak: 0,
  bestStreak: 0,
  bestChips: START_CHIPS,
};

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

export function loadBlackjackSettings(): BlackjackSettings {
  const saved = (read(SETTINGS_KEY) ?? {}) as Partial<BlackjackSettings>;
  const rules = { ...defaultBlackjackSettings.rules, ...saved.rules };
  if (![1, 2, 6].includes(rules.decks)) {
    rules.decks = defaultBlackjackSettings.rules.decks;
  }
  return { ...defaultBlackjackSettings, ...saved, speed: saved.speed === "fast" ? "fast" : "normal", rules };
}

export const saveBlackjackSettings = (settings: BlackjackSettings) => write(SETTINGS_KEY, settings);

export function loadBlackjackRecord(): BlackjackRecord {
  return { ...emptyBlackjackRecord, ...((read(RECORD_KEY) ?? {}) as Partial<BlackjackRecord>) };
}

export const saveBlackjackRecord = (record: BlackjackRecord) => write(RECORD_KEY, record);

/** Fichas e rodada em andamento, para continuar depois de fechar a página. */
export function loadBlackjackGame(): BlackjackState | null {
  const saved = read(SAVE_KEY);
  return isValidState(saved) ? saved : null;
}

export const saveBlackjackGame = (state: BlackjackState) => write(SAVE_KEY, state);
