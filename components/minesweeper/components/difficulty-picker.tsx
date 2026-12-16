"use client";

import { DIFFICULTIES, DIFFICULTY_ORDER } from "@/components/minesweeper/game/engine";
import type { MinesweeperDifficulty } from "@/components/minesweeper/game/types";

type DifficultyPickerProps = {
  label: string;
  value: MinesweeperDifficulty;
  difficultyLabel: (difficulty: MinesweeperDifficulty) => string;
  detailLabel: (size: string, mines: number) => string;
  onChange: (difficulty: MinesweeperDifficulty) => void;
};

/** Fácil / Médio / Difícil, com o tamanho e as minas de cada um. */
export function DifficultyPicker({ label, value, difficultyLabel, detailLabel, onChange }: DifficultyPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid w-full grid-cols-3 gap-2">
      {DIFFICULTY_ORDER.map((difficulty) => {
        const config = DIFFICULTIES[difficulty];
        const active = difficulty === value;
        return (
          <button
            key={difficulty}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(difficulty)}
            className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2 text-center transition ${
              active
                ? "border-minesweeper bg-minesweeper-soft text-minesweeper-ink"
                : "border-line-strong bg-surface text-ink hover:bg-chip"
            }`}
          >
            <span className="text-[15px] font-bold">{difficultyLabel(difficulty)}</span>
            <span className="text-xs font-semibold opacity-80">
              {detailLabel(`${config.cols}x${config.rows}`, config.mines)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
