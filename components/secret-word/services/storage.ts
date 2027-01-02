import { WORD_LENGTHS, plainWord, roundStatus } from "@/components/secret-word/game/engine";
import type { SecretWordMode, SecretWordRecord, SecretWordRound, SecretWordSettings, WordLength } from "@/components/secret-word/game/types";
import type { Language } from "@/lib/i18n";

const SETTINGS_KEY = "secret-word-settings";
const RECORDS_KEY = "secret-word-records";
const ROUND_KEY = "secret-word-round";
const RECENT_KEY = "secret-word-recent";
const RECENT_LIMIT = 100;

export const defaultSecretWordSettings: SecretWordSettings = { length: 5, soundEnabled: true, alphabetical: false, anyLetters: false };
export const emptySecretWordRecord: SecretWordRecord = { played: 0, wins: 0, streak: 0, bestStreak: 0, bestAttempts: null };

function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não lembra.
  }
}

export function loadSettings(): SecretWordSettings {
  const merged = { ...defaultSecretWordSettings, ...read<Partial<SecretWordSettings>>(SETTINGS_KEY) };
  return WORD_LENGTHS.includes(merged.length) ? merged : { ...merged, length: defaultSecretWordSettings.length };
}

export const saveSettings = (settings: SecretWordSettings) => write(SETTINGS_KEY, settings);

/** Recordes por idioma e tamanho da palavra ("pt-5"). */
export const recordKey = (language: Language, length: WordLength) => `${language}-${length}`;
export const loadRecords = () => read<Record<string, SecretWordRecord>>(RECORDS_KEY) ?? {};
export const saveRecords = (records: Record<string, SecretWordRecord>) => write(RECORDS_KEY, records);

const roundKey = (language: Language, mode: SecretWordMode) => `${ROUND_KEY}-${language}-${mode}`;

/**
 * Cada idioma guarda uma partida livre em andamento e o desafio do dia. O desafio fica guardado
 * também depois de terminado, para não ser jogado duas vezes.
 */
export function loadRound(language: Language, mode: SecretWordMode): SecretWordRound | null {
  const round = read<SecretWordRound>(roundKey(language, mode));
  const valid =
    round !== null &&
    WORD_LENGTHS.includes(round.length) &&
    typeof round.answer === "string" &&
    plainWord(round.answer).length === round.length &&
    Array.isArray(round.guesses) &&
    round.guesses.every((guess) => typeof guess === "string" && guess.length === round.length);
  if (!valid) return null;
  return mode === "free" && roundStatus(round) !== "playing" ? null : round;
}

export const saveRound = (language: Language, round: SecretWordRound) => write(roundKey(language, round.mode), round);

export const loadRecent = (language: Language) => read<string[]>(`${RECENT_KEY}-${language}`) ?? [];

export function addRecent(language: Language, word: string) {
  write(`${RECENT_KEY}-${language}`, [...loadRecent(language), word].slice(-RECENT_LIMIT));
}
