import { SONG_IDS, type SongId } from "@/components/clef/game/music";
import { LEVEL_IDS, type LevelId } from "@/components/clef/game/world";
import type { Mastery, Run } from "@/components/clef/game/engine";

export type ClefSettings = {
  /** "calm": sem chama e sem tempo no contra-ataque. */
  mode: "calm" | "adventure";
  noteNames: "solfege" | "letters";
  keyNames: boolean;
  sound: boolean;
  /** Para quem já lê partitura: abre todas as regiões. */
  unlockAll: boolean;
};

export type ClefProgress = {
  stars: Partial<Record<LevelId, number>>;
  songs: SongId[];
  pages: LevelId[];
  mastery: Mastery;
};

const SETTINGS_KEY = "clef-settings";
const PROGRESS_KEY = "clef-progress";
const RUN_KEY = "clef-run";

export const defaultClefSettings = (language: string): ClefSettings => ({
  mode: "adventure",
  noteNames: language === "en" ? "letters" : "solfege",
  keyNames: true,
  sound: true,
  unlockAll: false,
});

export const emptyClefProgress: ClefProgress = { stars: {}, songs: [], pages: [], mastery: {} };

function read<T>(key: string): Partial<T> | null {
  try {
    const raw = window.localStorage.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : null;
    return value && typeof value === "object" ? (value as Partial<T>) : null;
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

export const loadClefSettings = (language: string): ClefSettings => ({ ...defaultClefSettings(language), ...read<ClefSettings>(SETTINGS_KEY) });
export const saveClefSettings = (settings: ClefSettings) => write(SETTINGS_KEY, settings);

export function loadClefProgress(): ClefProgress {
  const saved = { ...emptyClefProgress, ...read<ClefProgress>(PROGRESS_KEY) };
  return {
    ...saved,
    songs: saved.songs.filter((id) => SONG_IDS.includes(id)),
    pages: saved.pages.filter((id) => LEVEL_IDS.includes(id)),
  };
}
export const saveClefProgress = (progress: ClefProgress) => write(PROGRESS_KEY, progress);

export function loadClefRun(): Run | null {
  const run = read<Run>(RUN_KEY) as Run | null;
  return run && LEVEL_IDS.includes(run.levelId) && Array.isArray(run.steps) && Array.isArray(run.pos) ? run : null;
}
export const saveClefRun = (run: Run | null) => write(RUN_KEY, run);
