import type {
  KakuroDifficulty,
  KakuroRecord,
  KakuroResult,
  KakuroSave,
  KakuroSettings,
} from "@/components/kakuro/game/types";

const SETTINGS_KEY = "kakuro-settings";
const RECORDS_KEY = "kakuro-records";
const LAST_RESULT_KEY = "kakuro-last-result";
const SAVE_KEY = "kakuro-save";

export const defaultKakuroSettings: KakuroSettings = {
  difficulty: "easy",
  showErrors: true,
  soundEnabled: true,
};

export const emptyKakuroRecord: KakuroRecord = { bestTimeSeconds: null, solved: 0 };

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
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não fica lembrado.
  }
}

export function loadKakuroSettings(): KakuroSettings {
  return { ...defaultKakuroSettings, ...read<Partial<KakuroSettings>>(SETTINGS_KEY, {}) };
}

export function saveKakuroSettings(settings: KakuroSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadKakuroRecords() {
  return read<Partial<Record<KakuroDifficulty, KakuroRecord>>>(RECORDS_KEY, {});
}

export function saveKakuroRecords(records: Partial<Record<KakuroDifficulty, KakuroRecord>>) {
  write(RECORDS_KEY, records);
}

export function loadLastKakuroResult() {
  return read<KakuroResult | null>(LAST_RESULT_KEY, null);
}

export function saveLastKakuroResult(result: KakuroResult) {
  write(LAST_RESULT_KEY, result);
}

/** Partida em andamento (null quando não há nenhuma). */
export function loadKakuroSave() {
  const save = read<KakuroSave | null>(SAVE_KEY, null);
  if (!save || !save.puzzle || !Array.isArray(save.values) || save.values.length !== save.puzzle.cells.length) {
    return null;
  }
  return save;
}

export function saveKakuroSave(save: KakuroSave | null) {
  write(SAVE_KEY, save);
}
