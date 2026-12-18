import { MAX_BOARD_SIZE, MIN_BOARD_SIZE } from "@/components/lights/game/engine";
import type { LightsRecord, LightsResult, LightsSettings } from "@/components/lights/game/types";

const SETTINGS_KEY = "lights-settings";
const RECORDS_KEY = "lights-records";
const LAST_RESULT_KEY = "lights-last-result";

export const defaultLightsSettings: LightsSettings = {
  boardSize: 5,
  soundEnabled: true,
  animationsEnabled: true,
};

export function loadLightsSettings() {
  if (typeof window === "undefined") {
    return defaultLightsSettings;
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return defaultLightsSettings;
    }
    const loaded = { ...defaultLightsSettings, ...(JSON.parse(raw) as Partial<LightsSettings>) };
    const size = Number(loaded.boardSize);
    loaded.boardSize = Number.isInteger(size)
      ? Math.min(MAX_BOARD_SIZE, Math.max(MIN_BOARD_SIZE, size))
      : defaultLightsSettings.boardSize;
    return loaded;
  } catch {
    return defaultLightsSettings;
  }
}

export function saveLightsSettings(settings: LightsSettings) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadLightsRecords() {
  if (typeof window === "undefined") {
    return {} as Record<string, LightsRecord>;
  }

  try {
    const raw = window.localStorage.getItem(RECORDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LightsRecord>) : {};
  } catch {
    return {} as Record<string, LightsRecord>;
  }
}

export function saveLightsRecords(records: Record<string, LightsRecord>) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

export function loadLastLightsResult() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(LAST_RESULT_KEY);
    return raw ? (JSON.parse(raw) as LightsResult) : null;
  } catch {
    return null;
  }
}

export function saveLastLightsResult(result: LightsResult) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
}
