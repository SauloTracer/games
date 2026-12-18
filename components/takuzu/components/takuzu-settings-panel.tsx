"use client";

import type { ReactNode } from "react";
import { BOARD_SIZES, DIFFICULTIES } from "@/components/takuzu/game/engine";
import type { TakuzuDifficulty, TakuzuSettings } from "@/components/takuzu/game/types";

type TakuzuSettingsPanelProps = {
  title: string;
  backLabel: string;
  boardSizeLabel: string;
  difficultyLabel: string;
  difficultyNames: Record<TakuzuDifficulty, string>;
  difficultyHints: Record<TakuzuDifficulty, string>;
  soundLabel: string;
  showErrorsLabel: string;
  settings: TakuzuSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof TakuzuSettings>(field: K, value: TakuzuSettings[K]) => void;
};

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition ${
        active ? "bg-ink text-white" : "border border-line-strong bg-surface text-ink hover:bg-chip"
      }`}
    >
      {children}
    </button>
  );
}

export function TakuzuSettingsPanel({
  title,
  backLabel,
  boardSizeLabel,
  difficultyLabel,
  difficultyNames,
  difficultyHints,
  soundLabel,
  showErrorsLabel,
  settings,
  onBack,
  onFieldChange,
}: TakuzuSettingsPanelProps) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip">
          {backLabel}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{boardSizeLabel}</p>
          <div role="group" aria-label={boardSizeLabel} className="mt-3 flex flex-wrap gap-2">
            {BOARD_SIZES.map((size) => (
              <Choice key={size} active={settings.boardSize === size} onClick={() => onFieldChange("boardSize", size)}>
                {size}x{size}
              </Choice>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{difficultyLabel}</p>
          <div role="group" aria-label={difficultyLabel} className="mt-3 flex flex-wrap gap-2">
            {DIFFICULTIES.map((difficulty) => (
              <Choice
                key={difficulty}
                active={settings.difficulty === difficulty}
                onClick={() => onFieldChange("difficulty", difficulty)}
              >
                {difficultyNames[difficulty]}
              </Choice>
            ))}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{difficultyHints[settings.difficulty]}</p>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.showErrors}
              onChange={(event) => onFieldChange("showErrors", event.target.checked)}
            />
            {showErrorsLabel}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
            />
            {soundLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
