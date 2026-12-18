import type { MeteorosSettings } from "@/components/meteoros/game/types";

const SETTINGS_KEY = "meteoros-settings";
const BEST_SCORE_KEY = "meteoros-best-score";

export const defaultMeteorosSettings: MeteorosSettings = {
  volume: 70,
  muted: false,
  autoFire: true,
};

export function loadMeteorosSettings(): MeteorosSettings {
  if (typeof window === "undefined") {
    return defaultMeteorosSettings;
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return defaultMeteorosSettings;
    }
    const parsed = JSON.parse(raw) as Partial<MeteorosSettings>;
    return { ...defaultMeteorosSettings, ...parsed };
  } catch {
    return defaultMeteorosSettings;
  }
}

export function saveMeteorosSettings(settings: MeteorosSettings) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Sem storage: as configurações valem só nesta visita.
  }
}

export function loadBestMeteorosScore() {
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

export function saveBestMeteorosScore(score: number) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Sem storage: o recorde vale só nesta visita.
  }
}
