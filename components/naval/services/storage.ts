import { CELL_COUNT, effectiveRules, isFleetSunk, isValidFleet } from "@/components/naval/game/engine";
import type { NavalDifficulty, NavalMatch, NavalRecord, NavalSettings, Sea } from "@/components/naval/game/types";

const SETTINGS_KEY = "naval-settings";
const RECORDS_KEY = "naval-records";
const CURRENT_MATCH_KEY = "naval-current-match";

const DIFFICULTIES: NavalDifficulty[] = ["easy", "medium", "hard"];

export const defaultNavalSettings: NavalSettings = {
  difficulty: "medium",
  allowTouching: false,
  hitAgain: false,
  shotsPerTurn: 1,
  showHits: true,
  soundEnabled: true,
};

export const emptyNavalRecord: NavalRecord = { wins: 0, losses: 0, bestShots: null };

export type NavalRecords = Partial<Record<NavalDifficulty, NavalRecord>>;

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
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Sem storage (modo privado, cota cheia): o jogo segue, só não guarda.
  }
}

export function loadNavalSettings(): NavalSettings {
  const settings = { ...defaultNavalSettings, ...(read<Partial<NavalSettings>>(SETTINGS_KEY) ?? {}) };
  return {
    ...settings,
    difficulty: DIFFICULTIES.includes(settings.difficulty) ? settings.difficulty : defaultNavalSettings.difficulty,
    shotsPerTurn: settings.shotsPerTurn === 3 ? 3 : 1,
  };
}

export function saveNavalSettings(settings: NavalSettings) {
  write(SETTINGS_KEY, settings);
}

/** Recordes contra o computador, um por dificuldade. */
export function loadNavalRecords(): NavalRecords {
  return read<NavalRecords>(RECORDS_KEY) ?? {};
}

export function saveNavalRecords(records: NavalRecords) {
  write(RECORDS_KEY, records);
}

function isValidSea(sea: Sea | undefined, allowTouching: boolean) {
  return (
    !!sea &&
    Array.isArray(sea.ships) &&
    Array.isArray(sea.shots) &&
    sea.shots.length === CELL_COUNT &&
    sea.shots.every((mark) => mark === "none" || mark === "miss" || mark === "hit" || mark === "clear") &&
    Array.isArray(sea.volleys) &&
    sea.volleys.every((volley) => Array.isArray(volley.cells) && typeof volley.hits === "number") &&
    isValidFleet(sea.ships, allowTouching) &&
    !isFleetSunk(sea)
  );
}

/** Partida guardada, ou null se não houver ou se os dados não fizerem sentido. */
export function loadNavalMatch(): NavalMatch | null {
  const match = read<NavalMatch>(CURRENT_MATCH_KEY);
  // Partidas guardadas antes da opção de 3 tiros não têm rodadas nem as regras novas.
  if (match?.human && match.cpu) {
    match.human.volleys ??= [];
    match.cpu.volleys ??= [];
  }
  try {
    if (
      !match ||
      !match.rules ||
      !DIFFICULTIES.includes(match.difficulty) ||
      (match.turn !== "human" && match.turn !== "cpu") ||
      !isValidSea(match.human, match.rules.allowTouching) ||
      !isValidSea(match.cpu, match.rules.allowTouching)
    ) {
      return null;
    }
  } catch {
    return null;
  }
  const rules = effectiveRules({ ...match.rules, shotsPerTurn: match.rules.shotsPerTurn === 3 ? 3 : 1, showHits: match.rules.showHits !== false });
  return { ...match, rules, winner: null };
}

export function saveNavalMatch(match: NavalMatch | null) {
  write(CURRENT_MATCH_KEY, match);
}
