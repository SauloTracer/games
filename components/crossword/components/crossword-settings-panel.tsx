"use client";

import type { CrosswordSettings } from "@/components/crossword/game/types";

type CrosswordSettingsPanelProps = {
  title: string;
  backLabel: string;
  showErrorsLabel: string;
  showErrorsHint: string;
  soundLabel: string;
  settings: CrosswordSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof CrosswordSettings>(field: K, value: CrosswordSettings[K]) => void;
};

export function CrosswordSettingsPanel({
  title,
  backLabel,
  showErrorsLabel,
  showErrorsHint,
  soundLabel,
  settings,
  onBack,
  onFieldChange,
}: CrosswordSettingsPanelProps) {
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
              checked={settings.showErrors}
              onChange={(event) => onFieldChange("showErrors", event.target.checked)}
            />
            {showErrorsLabel}
          </label>
          <p className="mt-1 text-[13px] leading-5 text-muted">{showErrorsHint}</p>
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
