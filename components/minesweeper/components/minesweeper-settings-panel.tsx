"use client";

import type { ReactNode } from "react";
import type { MinesweeperSettings } from "@/components/minesweeper/game/types";

type MinesweeperSettingsPanelProps = {
  title: string;
  backLabel: string;
  difficultyLabel: string;
  picker: ReactNode;
  soundLabel: string;
  vibrationLabel: string;
  settings: MinesweeperSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof MinesweeperSettings>(field: K, value: MinesweeperSettings[K]) => void;
};

export function MinesweeperSettingsPanel({
  title,
  backLabel,
  difficultyLabel,
  picker,
  soundLabel,
  vibrationLabel,
  settings,
  onBack,
  onFieldChange,
}: MinesweeperSettingsPanelProps) {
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
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.08em] text-subtle">{difficultyLabel}</p>
          {picker}
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
            />
            {soundLabel}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.vibrationEnabled}
              onChange={(event) => onFieldChange("vibrationEnabled", event.target.checked)}
            />
            {vibrationLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
