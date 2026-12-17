import type { PaddleDifficulty, PaddleRecords, PaddleSettings } from "@/components/paddle/game/types";

const SETTINGS_KEY = "paddle-settings";
const RECORDS_KEY = "paddle-records";

export const defaultPaddleSettings: PaddleSettings = {
  difficulty: "normal",
  targetScore: 7,
  volume: 70,
  muted: false,
};

export const emptyPaddleRecords: PaddleRecords = {
  wins: { easy: 0, normal: 0, hard: 0 },
  currentStreak: 0,
  bestStreak: 0,
  longestRally: 0,
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? ({ ...fallback, ...(JSON.parse(raw) as Partial<T>) } as T) : fallback;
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
    // Sem storage (aba privada, cota cheia): o jogo segue, só não guarda.
  }
}

export function loadPaddleSettings(): PaddleSettings {
  const settings = read(SETTINGS_KEY, defaultPaddleSettings);
  return {
    ...settings,
    difficulty: (["easy", "normal", "hard"] as const).includes(settings.difficulty) ? settings.difficulty : "normal",
    targetScore: ([5, 7, 11] as const).includes(settings.targetScore) ? settings.targetScore : 7,
  };
}

export function savePaddleSettings(settings: PaddleSettings) {
  write(SETTINGS_KEY, settings);
}

export function loadPaddleRecords(): PaddleRecords {
  const records = read(RECORDS_KEY, emptyPaddleRecords);
  return { ...records, wins: { ...emptyPaddleRecords.wins, ...records.wins } };
}

/**
 * Registra o fim de uma partida. Vitórias e sequência só contam contra o computador;
 * a maior troca de bola conta nos dois modos.
 */
export function recordPaddleMatch(
  records: PaddleRecords,
  match: { againstCpu: boolean; won: boolean; difficulty: PaddleDifficulty; longestRally: number },
): PaddleRecords {
  const next: PaddleRecords = {
    ...records,
    wins: { ...records.wins },
    longestRally: Math.max(records.longestRally, match.longestRally),
  };
  if (match.againstCpu) {
    if (match.won) {
      next.wins[match.difficulty] += 1;
      next.currentStreak += 1;
      next.bestStreak = Math.max(next.bestStreak, next.currentStreak);
    } else {
      next.currentStreak = 0;
    }
  }
  write(RECORDS_KEY, next);
  return next;
}
