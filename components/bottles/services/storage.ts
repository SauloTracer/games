import type { BottlesProgress, BottlesSave, BottlesSettings } from "@/components/bottles/game/types";

const SETTINGS_KEY = "bottles-settings";
const PROGRESS_KEY = "bottles-progress";
const SAVE_KEY = "bottles-save";

export const defaultBottlesSettings: BottlesSettings = {
  difficulty: "easy",
  soundEnabled: true,
  animationsEnabled: true,
  symbolsEnabled: false,
};

export const emptyBottlesProgress: BottlesProgress = { easy: {}, medium: {}, hard: {}, expert: {} };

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
    // Sem storage (modo privado, cota cheia): o jogo segue, só não lembra.
  }
}

export function loadBottlesSettings(): BottlesSettings {
  const settings = { ...defaultBottlesSettings, ...read<Partial<BottlesSettings>>(SETTINGS_KEY, {}) };
  return settings.difficulty in emptyBottlesProgress ? settings : { ...settings, difficulty: defaultBottlesSettings.difficulty };
}

export function saveBottlesSettings(settings: BottlesSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadBottlesProgress(): BottlesProgress {
  return { ...emptyBottlesProgress, ...read<Partial<BottlesProgress>>(PROGRESS_KEY, {}) };
}

export function saveBottlesProgress(progress: BottlesProgress) {
  write(PROGRESS_KEY, progress);
}

export function loadBottlesSave(): BottlesSave | null {
  const save = read<BottlesSave | null>(SAVE_KEY, null);
  return save && save.difficulty in emptyBottlesProgress && save.level >= 1 && Array.isArray(save.pours) ? save : null;
}

export function saveBottlesSave(save: BottlesSave | null) {
  write(SAVE_KEY, save);
}
