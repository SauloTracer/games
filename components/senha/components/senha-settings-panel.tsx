"use client";

import type { SenhaSettings } from "@/components/senha/game/types";

type SenhaSettingsPanelProps = {
  title: string;
  backLabel: string;
  soundLabel: string;
  numbersLabel: string;
  numbersHint: string;
  settings: SenhaSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof SenhaSettings>(field: K, value: SenhaSettings[K]) => void;
};

export function SenhaSettingsPanel({
  title,
  backLabel,
  soundLabel,
  numbersLabel,
  numbersHint,
  settings,
  onBack,
  onFieldChange,
}: SenhaSettingsPanelProps) {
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
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
            />
            {soundLabel}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.showNumbers}
              onChange={(event) => onFieldChange("showNumbers", event.target.checked)}
            />
            {numbersLabel}
          </label>
          <p className="mt-1 pl-7 text-sm leading-6 text-muted">{numbersHint}</p>
        </div>
      </div>
    </section>
  );
}
