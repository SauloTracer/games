"use client";

import type { CalcudokuSettings } from "@/components/calcudoku/game/types";

type CalcudokuSettingsPanelProps = {
  title: string;
  backLabel: string;
  conflictsLabel: string;
  conflictsHint: string;
  soundLabel: string;
  settings: CalcudokuSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof CalcudokuSettings>(field: K, value: CalcudokuSettings[K]) => void;
};

export function CalcudokuSettingsPanel({
  title,
  backLabel,
  conflictsLabel,
  conflictsHint,
  soundLabel,
  settings,
  onBack,
  onFieldChange,
}: CalcudokuSettingsPanelProps) {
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
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.showConflicts}
              onChange={(event) => onFieldChange("showConflicts", event.target.checked)}
            />
            {conflictsLabel}
          </label>
          <p className="mt-1 text-sm leading-6 text-muted">{conflictsHint}</p>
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
