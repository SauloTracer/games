import { GENERATOR_VERSION, levelShape, LOGIC_GRID_LEVELS, markCount } from "@/components/logic-grid/game/engine";
import type {
  LogicGridLevel,
  LogicGridRecord,
  LogicGridResult,
  LogicGridSave,
  LogicGridSettings,
} from "@/components/logic-grid/game/types";

const SETTINGS_KEY = "logic-grid-settings";
const RECORDS_KEY = "logic-grid-records";
const LAST_RESULT_KEY = "logic-grid-last-result";
const SAVE_KEY = "logic-grid-save";
/** Datas (AAAA-MM-DD) dos desafios do dia já resolvidos. */
const DAILY_KEY = "logic-grid-daily";

export const defaultLogicGridSettings: LogicGridSettings = {
  level: "easy",
  soundEnabled: true,
  autoCross: true,
  showMistakes: false,
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não fica salvo.
  }
}

export function loadSettings(): LogicGridSettings {
  const loaded = { ...defaultLogicGridSettings, ...read<Partial<LogicGridSettings>>(SETTINGS_KEY, {}) };
  return LOGIC_GRID_LEVELS.includes(loaded.level) ? loaded : { ...loaded, level: defaultLogicGridSettings.level };
}

export const saveSettings = (settings: LogicGridSettings) => write(SETTINGS_KEY, settings);

export type LogicGridRecords = Partial<Record<LogicGridLevel, LogicGridRecord>>;

export const loadRecords = () => read<LogicGridRecords>(RECORDS_KEY, {});
export const saveRecords = (records: LogicGridRecords) => write(RECORDS_KEY, records);

export const loadLastResult = () => read<LogicGridResult | null>(LAST_RESULT_KEY, null);
export const saveLastResult = (result: LogicGridResult) => write(LAST_RESULT_KEY, result);

export function loadSave() {
  const save = read<LogicGridSave | null>(SAVE_KEY, null);
  if (!save || save.version !== GENERATOR_VERSION || !LOGIC_GRID_LEVELS.includes(save.level)) {
    return null;
  }
  const { size, categories } = levelShape(save.level);
  return save.marks?.length === markCount(size, categories) ? save : null;
}

export const saveGame = (save: LogicGridSave | null) => write(SAVE_KEY, save);

export const loadSolvedDailies = () => read<string[]>(DAILY_KEY, []);

export function markDailySolved(date: string) {
  const solved = loadSolvedDailies().filter((value) => value !== date);
  // Guarda só os últimos 60 dias.
  write(DAILY_KEY, [...solved, date].slice(-60));
}
