import type { Difficulty } from "@/lib/types";
import type { SudokuVariantId } from "@/components/sudoku-variants/game/types";

export type VariantRecord = { solved: number; bestSeconds: number | null };
export type VariantRecords = Record<Difficulty, VariantRecord>;

const emptyRecord = (): VariantRecord => ({ solved: 0, bestSeconds: null });

function recordsKey(id: SudokuVariantId) {
  return `sudoku-${id}-records`;
}

/** Recordes por dificuldade (partidas resolvidas sem ajuda e melhor tempo), guardados no navegador. */
export function readVariantRecords(id: SudokuVariantId): VariantRecords {
  const records: VariantRecords = { easy: emptyRecord(), medium: emptyRecord(), hard: emptyRecord(), expert: emptyRecord() };
  try {
    const saved = JSON.parse(localStorage.getItem(recordsKey(id)) ?? "{}") as Partial<VariantRecords>;
    for (const difficulty of Object.keys(records) as Difficulty[]) {
      const entry = saved[difficulty];
      if (entry && typeof entry.solved === "number") {
        records[difficulty] = {
          solved: entry.solved,
          bestSeconds: typeof entry.bestSeconds === "number" ? entry.bestSeconds : null,
        };
      }
    }
  } catch {
    // Storage bloqueado ou corrompido: começa do zero.
  }
  return records;
}

/** Registra uma partida resolvida e diz se o tempo é o novo recorde da dificuldade. */
export function saveVariantResult(id: SudokuVariantId, difficulty: Difficulty, seconds: number) {
  const records = readVariantRecords(id);
  const current = records[difficulty];
  const isNewBest = current.bestSeconds === null || seconds < current.bestSeconds;
  records[difficulty] = {
    solved: current.solved + 1,
    bestSeconds: isNewBest ? seconds : current.bestSeconds,
  };
  try {
    localStorage.setItem(recordsKey(id), JSON.stringify(records));
  } catch {
    // Sem storage, o recorde vale só nesta visita.
  }
  return { records, isNewBest };
}

export function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
