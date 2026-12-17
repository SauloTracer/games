import type {
  WordsearchDifficulty,
  WordsearchRecord,
  WordsearchResult,
  WordsearchSettings,
} from "@/components/wordsearch/game/types";

const SETTINGS_KEY = "wordsearch-settings";
const RECORDS_KEY = "wordsearch-records";
const LAST_RESULT_KEY = "wordsearch-last-result";

export const defaultWordsearchSettings: WordsearchSettings = {
  difficulty: "easy",
  theme: "random",
  soundEnabled: true,
};

export const emptyWordsearchRecord: WordsearchRecord = { bestTimeSeconds: null, completed: 0 };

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
    // Sem storage: o jogo segue, só não guarda nada.
  }
}

export function loadWordsearchSettings(): WordsearchSettings {
  return { ...defaultWordsearchSettings, ...read<Partial<WordsearchSettings>>(SETTINGS_KEY, {}) };
}

export function saveWordsearchSettings(settings: WordsearchSettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes por dificuldade: melhor tempo e quantas grades já foram completadas. */
export function loadWordsearchRecords() {
  return read<Partial<Record<WordsearchDifficulty, WordsearchRecord>>>(RECORDS_KEY, {});
}

export function saveWordsearchRecords(records: Partial<Record<WordsearchDifficulty, WordsearchRecord>>) {
  write(RECORDS_KEY, records);
}

export function loadLastWordsearchResult() {
  return read<WordsearchResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastWordsearchResult(result: WordsearchResult) {
  write(LAST_RESULT_KEY, result);
}
