import { isMemoryLevel } from "@/components/memory/game/engine";
import type { MemoryRecord, MemoryResult, MemorySettings } from "@/components/memory/game/types";

const SETTINGS_KEY = "memory-settings";
const RECORDS_KEY = "memory-records";
const LAST_RESULT_KEY = "memory-last-result";

export const defaultMemorySettings: MemorySettings = {
  level: "medium",
  soundEnabled: true,
  animationsEnabled: true,
};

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
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo continua, só não guarda.
  }
}

export function loadMemorySettings(): MemorySettings {
  const saved = read<Partial<MemorySettings>>(SETTINGS_KEY);
  if (!saved) {
    return defaultMemorySettings;
  }
  const merged = { ...defaultMemorySettings, ...saved };
  return isMemoryLevel(merged.level) ? merged : { ...merged, level: defaultMemorySettings.level };
}

export function saveMemorySettings(settings: MemorySettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes por nível ("easy", "medium"...). */
export function loadMemoryRecords() {
  return read<Record<string, MemoryRecord>>(RECORDS_KEY) ?? {};
}

export function saveMemoryRecords(records: Record<string, MemoryRecord>) {
  write(RECORDS_KEY, records);
}

export function loadLastMemoryResult() {
  const result = read<MemoryResult>(LAST_RESULT_KEY);
  return result && isMemoryLevel(result.level) ? result : null;
}

export function saveLastMemoryResult(result: MemoryResult) {
  write(LAST_RESULT_KEY, result);
}
