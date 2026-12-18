import type { MahjongLayoutId, MahjongRecord, MahjongResult, MahjongSettings } from "@/components/mahjong/game/types";
import { MAHJONG_LAYOUT_IDS } from "@/components/mahjong/game/layouts";

const SETTINGS_KEY = "mahjong-settings";
const RECORDS_KEY = "mahjong-records";
const LAST_RESULT_KEY = "mahjong-last-result";

export const defaultMahjongSettings: MahjongSettings = {
  layout: "piramide",
  soundEnabled: true,
  highlightFree: true,
};

export const emptyMahjongRecord: MahjongRecord = { bestTimeSeconds: null, wins: 0 };

function readJson<T>(key: string): T | null {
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

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não lembra.
  }
}

export function loadMahjongSettings(): MahjongSettings {
  const saved = readJson<Partial<MahjongSettings>>(SETTINGS_KEY);
  const settings = { ...defaultMahjongSettings, ...(saved ?? {}) };
  if (!MAHJONG_LAYOUT_IDS.includes(settings.layout)) {
    settings.layout = defaultMahjongSettings.layout;
  }
  return settings;
}

export function saveMahjongSettings(settings: MahjongSettings) {
  writeJson(SETTINGS_KEY, settings);
}

export function loadMahjongRecords(): Partial<Record<MahjongLayoutId, MahjongRecord>> {
  return readJson<Partial<Record<MahjongLayoutId, MahjongRecord>>>(RECORDS_KEY) ?? {};
}

export function saveMahjongRecords(records: Partial<Record<MahjongLayoutId, MahjongRecord>>) {
  writeJson(RECORDS_KEY, records);
}

export function loadLastMahjongResult() {
  return readJson<MahjongResult>(LAST_RESULT_KEY);
}

export function saveLastMahjongResult(result: MahjongResult) {
  writeJson(LAST_RESULT_KEY, result);
}
