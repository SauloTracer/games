import { COMMON_RULES, isValidRules, isValidState, matchWinner, upgradeState, VARIANTS } from "@/components/buraco/game/engine";
import type { BuracoRecord, BuracoSettings, BuracoState } from "@/components/buraco/game/types";

const SETTINGS_KEY = "buraco-settings";
const RECORD_KEY = "buraco-record";
const SAVE_KEY = "buraco-save";

export const defaultBuracoSettings: BuracoSettings = {
  mode: "pairs",
  rules: { ...VARIANTS.open, target: 1500 },
  difficulty: "hard",
  speed: "normal",
  sort: "suit",
  soundEnabled: true,
};

export const emptyBuracoRecord: BuracoRecord = { wins: 0, losses: 0, streak: 0, bestStreak: 0, bestScore: 0 };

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

export function loadBuracoSettings(): BuracoSettings {
  const saved = (read(SETTINGS_KEY) ?? {}) as Partial<BuracoSettings>;
  const merged = { ...defaultBuracoSettings, ...saved };
  const rules = { ...COMMON_RULES, ...saved.rules };
  return { ...merged, rules: isValidRules(rules) ? rules : defaultBuracoSettings.rules };
}

export const saveBuracoSettings = (settings: BuracoSettings) => write(SETTINGS_KEY, settings);

export function loadBuracoRecord(): BuracoRecord {
  return { ...emptyBuracoRecord, ...((read(RECORD_KEY) ?? {}) as Partial<BuracoRecord>) };
}

export const saveBuracoRecord = (record: BuracoRecord) => write(RECORD_KEY, record);

/** Partida em andamento: são várias rodadas, então ela sobrevive a fechar a página. */
export function loadBuracoGame(): BuracoState | null {
  const saved = upgradeState(read(SAVE_KEY));
  return isValidState(saved) ? saved : null;
}

export const saveBuracoGame = (state: BuracoState | null) =>
  write(SAVE_KEY, state && matchWinner(state) === null ? state : null);
