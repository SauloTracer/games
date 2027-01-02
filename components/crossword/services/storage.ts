import type { Language } from "@/lib/i18n";
import type { CrosswordRecord, CrosswordRecords, CrosswordSave, CrosswordSettings } from "@/components/crossword/game/types";

const SETTINGS_KEY = "crossword-settings";
const RECORDS_KEY = "crossword-records";
/** Partida, palavras recentes e desafios resolvidos são separados por idioma. */
const SAVE_KEY = "crossword-save";
const RECENT_KEY = "crossword-recent";
const DAILY_KEY = "crossword-daily";

const MAX_RECENT = 80;

export const defaultCrosswordSettings: CrosswordSettings = { difficulty: "easy", showErrors: false, soundEnabled: true };
export const emptyCrosswordRecord: CrosswordRecord = { bestTimeSeconds: null, solved: 0 };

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
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não fica lembrado.
  }
}

export function loadCrosswordSettings(): CrosswordSettings {
  return { ...defaultCrosswordSettings, ...read<Partial<CrosswordSettings>>(SETTINGS_KEY, {}) };
}

export function saveCrosswordSettings(settings: CrosswordSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadCrosswordRecords() {
  return read<CrosswordRecords>(RECORDS_KEY, {});
}

export function saveCrosswordRecords(records: CrosswordRecords) {
  write(RECORDS_KEY, records);
}

export function loadCrosswordSave(language: Language): CrosswordSave | null {
  const save = read<CrosswordSave | null>(`${SAVE_KEY}-${language}`, null);
  const valid =
    save &&
    Array.isArray(save.puzzle?.solution) &&
    Array.isArray(save.puzzle.entries) &&
    save.puzzle.entries.length > 0 &&
    Array.isArray(save.revealed) &&
    Array.isArray(save.letters) &&
    save.letters.length === save.puzzle.solution.length;
  return valid ? save : null;
}

export function saveCrosswordSave(language: Language, save: CrosswordSave | null) {
  write(`${SAVE_KEY}-${language}`, save);
}

export function loadRecentAnswers(language: Language) {
  const recent = read<string[]>(`${RECENT_KEY}-${language}`, []);
  return Array.isArray(recent) ? recent : [];
}

export function addRecentAnswers(language: Language, answers: string[]) {
  write(`${RECENT_KEY}-${language}`, [...new Set([...answers, ...loadRecentAnswers(language)])].slice(0, MAX_RECENT));
}

export function isDailySolved(language: Language, date: string) {
  return read<string | null>(`${DAILY_KEY}-${language}`, null) === date;
}

export function markDailySolved(language: Language, date: string) {
  write(`${DAILY_KEY}-${language}`, date);
}
