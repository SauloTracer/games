import { ARTWORK_IDS } from "@/components/jigsaw/game/artworks";
import { isComplete, isValidState } from "@/components/jigsaw/game/engine";
import type { JigsawRecords, JigsawSavedGame, JigsawSettings } from "@/components/jigsaw/game/types";

const SETTINGS_KEY = "jigsaw-settings";
const RECORDS_KEY = "jigsaw-records";
/** Uma partida guardada por obra. */
const GAME_KEY = "jigsaw-game-";

export const defaultJigsawSettings: JigsawSettings = { soundEnabled: true, guide: true };

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não guarda.
  }
}

export function loadJigsawSettings(): JigsawSettings {
  return { ...defaultJigsawSettings, ...(read<Partial<JigsawSettings>>(SETTINGS_KEY) ?? {}) };
}

export function saveJigsawSettings(settings: JigsawSettings) {
  write(SETTINGS_KEY, settings);
}

export const recordKey = (artId: string, pieces: number) => `${artId}:${pieces}`;

export function loadJigsawRecords(): JigsawRecords {
  return read<JigsawRecords>(RECORDS_KEY) ?? {};
}

export function saveJigsawRecords(records: JigsawRecords) {
  write(RECORDS_KEY, records);
}

export function loadJigsawGame(artId: string): JigsawSavedGame | null {
  const saved = read<JigsawSavedGame>(GAME_KEY + artId);
  if (!saved || !isValidState(saved.state, ARTWORK_IDS) || saved.state.artId !== artId || isComplete(saved.state)) return null;
  return { state: saved.state, elapsedSeconds: Number(saved.elapsedSeconds) || 0 };
}

export function saveJigsawGame(artId: string, game: JigsawSavedGame | null) {
  write(GAME_KEY + artId, game);
}
