import type { BreakoutSettings } from "@/components/breakout/game/types";

const SETTINGS_KEY = "breakout-settings";
const BEST_SCORE_KEY = "breakout-best-score";
const BEST_LEVEL_KEY = "breakout-best-level";

export const defaultBreakoutSettings: BreakoutSettings = {
  ballSpeed: "normal",
  volume: 70,
  muted: false,
};

function readNumber(key: string) {
  if (typeof window === "undefined") {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeValue(key: string, value: string) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sem storage (modo privado etc.): o jogo segue, só não guarda.
  }
}

export function loadBreakoutSettings(): BreakoutSettings {
  if (typeof window === "undefined") {
    return defaultBreakoutSettings;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return defaultBreakoutSettings;
    }
    const parsed = JSON.parse(raw) as Partial<BreakoutSettings>;
    const merged = { ...defaultBreakoutSettings, ...parsed };
    if (!["slow", "normal", "fast"].includes(merged.ballSpeed)) {
      merged.ballSpeed = defaultBreakoutSettings.ballSpeed;
    }
    return merged;
  } catch {
    return defaultBreakoutSettings;
  }
}

export function saveBreakoutSettings(settings: BreakoutSettings) {
  writeValue(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadBestBreakoutScore() {
  return readNumber(BEST_SCORE_KEY);
}

export function saveBestBreakoutScore(score: number) {
  writeValue(BEST_SCORE_KEY, String(score));
}

/** Maior fase alcançada (1 = primeira). */
export function loadBestBreakoutLevel() {
  return readNumber(BEST_LEVEL_KEY);
}

export function saveBestBreakoutLevel(level: number) {
  writeValue(BEST_LEVEL_KEY, String(level));
}
