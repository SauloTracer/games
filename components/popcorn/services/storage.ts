import type { PopcornSettings } from "@/components/popcorn/game/types";

const SETTINGS_KEY = "popcorn-settings";
const BEST_SCORE_KEY = "popcorn-best-score";

export const defaultPopcornSettings: PopcornSettings = {
  volume: 70,
  muted: false,
  difficulty: "normal",
};

export function loadPopcornSettings(): PopcornSettings {
  if (typeof window === "undefined") {
    return defaultPopcornSettings;
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return defaultPopcornSettings;
    }
    const parsed = JSON.parse(raw) as Partial<PopcornSettings>;
    return { ...defaultPopcornSettings, ...parsed };
  } catch {
    return defaultPopcornSettings;
  }
}

export function savePopcornSettings(settings: PopcornSettings) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Sem storage: as configurações valem só nesta visita.
  }
}

export function loadBestPopcornScore() {
  if (typeof window === "undefined") {
    return 0;
  }
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestPopcornScore(score: number) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Sem storage: o recorde vale só nesta visita.
  }
}

const STAGE_KEY = "popcorn-stage";

/** Última fase liberada (a partir de 0). */
export function loadUnlockedStage() {
  try {
    const parsed = Number(window.localStorage.getItem(STAGE_KEY) ?? 0);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveUnlockedStage(stage: number) {
  try {
    window.localStorage.setItem(STAGE_KEY, String(stage));
  } catch {
    // Sem storage: as fases liberadas valem só nesta visita.
  }
}
