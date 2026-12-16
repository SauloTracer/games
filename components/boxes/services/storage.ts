import type { BoxesRecord, BoxesSettings } from "@/components/boxes/game/types";

const SETTINGS_KEY = "boxes-settings";
const RECORDS_KEY = "boxes-records";
const CURRENT_LEVEL_KEY = "boxes-current-level";

export const defaultBoxesSettings: BoxesSettings = {
  soundEnabled: true,
};

export const emptyBoxesRecord: BoxesRecord = { bestMoves: null, bestPushes: null, bestTimeSeconds: null };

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
    // Sem storage: o jogo funciona igual, só não guarda o progresso.
  }
}

export function loadBoxesSettings(): BoxesSettings {
  return { ...defaultBoxesSettings, ...read<Partial<BoxesSettings>>(SETTINGS_KEY, {}) };
}

export function saveBoxesSettings(settings: BoxesSettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes por fase, indexados pelo id estável da fase (ex.: "f07"). */
export function loadBoxesRecords(): Record<string, BoxesRecord> {
  return read<Record<string, BoxesRecord>>(RECORDS_KEY, {});
}

export function saveBoxesRecords(records: Record<string, BoxesRecord>) {
  write(RECORDS_KEY, records);
}

export function loadBoxesCurrentLevel(): string | null {
  return read<string | null>(CURRENT_LEVEL_KEY, null);
}

export function saveBoxesCurrentLevel(levelId: string) {
  write(CURRENT_LEVEL_KEY, levelId);
}

/** Quantas fases já foram concluídas (usado na página inicial, por exemplo). */
export function countSolvedBoxesLevels(records: Record<string, BoxesRecord> = loadBoxesRecords()) {
  return Object.values(records).filter((record) => record?.bestMoves !== null && record?.bestMoves !== undefined).length;
}
