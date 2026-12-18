import { SENHA_DIFFICULTIES, SENHA_LEVELS } from "@/components/senha/game/engine";
import type { SenhaDifficulty, SenhaRecord, SenhaResult, SenhaSave, SenhaSettings } from "@/components/senha/game/types";

const SETTINGS_KEY = "senha-settings";
const RECORDS_KEY = "senha-records";
const LAST_RESULT_KEY = "senha-last-result";
const SAVE_KEY = "senha-save";

export const defaultSenhaSettings: SenhaSettings = {
  difficulty: "medium",
  soundEnabled: true,
  showNumbers: true,
};

export const emptySenhaRecord: SenhaRecord = { bestAttempts: null, bestTimeSeconds: null, wins: 0, played: 0 };

function read<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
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
    // Sem storage (modo privado, cota cheia): o jogo segue, só não lembra.
  }
}

function isDifficulty(value: unknown): value is SenhaDifficulty {
  return typeof value === "string" && (SENHA_DIFFICULTIES as string[]).includes(value);
}

export function loadSenhaSettings(): SenhaSettings {
  const saved = read<Partial<SenhaSettings>>(SETTINGS_KEY);
  const merged = { ...defaultSenhaSettings, ...saved };
  return isDifficulty(merged.difficulty) ? merged : { ...merged, difficulty: defaultSenhaSettings.difficulty };
}

export function saveSenhaSettings(settings: SenhaSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadSenhaRecords() {
  return read<Partial<Record<SenhaDifficulty, SenhaRecord>>>(RECORDS_KEY) ?? {};
}

export function saveSenhaRecords(records: Partial<Record<SenhaDifficulty, SenhaRecord>>) {
  write(RECORDS_KEY, records);
}

export function loadLastSenhaResult() {
  return read<SenhaResult>(LAST_RESULT_KEY);
}

export function saveLastSenhaResult(result: SenhaResult) {
  write(LAST_RESULT_KEY, result);
}

/** Devolve a partida salva só se ela ainda fizer sentido para o nível dela. */
export function loadSenhaSave(): SenhaSave | null {
  const save = read<SenhaSave>(SAVE_KEY);
  if (!save || !isDifficulty(save.difficulty)) {
    return null;
  }
  const level = SENHA_LEVELS[save.difficulty];
  const valid =
    Array.isArray(save.secret) &&
    save.secret.length === level.length &&
    Array.isArray(save.attempts) &&
    save.attempts.length < level.maxAttempts &&
    Array.isArray(save.current) &&
    save.current.length === level.length;
  return valid ? save : null;
}

export function saveSenhaSave(save: SenhaSave | null) {
  write(SAVE_KEY, save);
}
