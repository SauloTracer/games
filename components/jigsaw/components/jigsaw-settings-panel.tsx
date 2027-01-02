"use client";

import type { JigsawSettings } from "@/components/jigsaw/game/types";

type JigsawSettingsPanelProps = {
  title: string;
  backLabel: string;
  options: Array<{ field: keyof JigsawSettings; label: string; hint?: string }>;
  settings: JigsawSettings;
  onBack: () => void;
  onFieldChange: (field: keyof JigsawSettings, value: boolean) => void;
};

export function JigsawSettingsPanel({ title, backLabel, options, settings, onBack, onFieldChange }: JigsawSettingsPanelProps) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {backLabel}
        </button>
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-line bg-ground p-5">
        {options.map(({ field, label, hint }) => (
          <div key={field}>
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                checked={settings[field]}
                onChange={(event) => onFieldChange(field, event.target.checked)}
                className="accent-jigsaw"
              />
              {label}
            </label>
            {hint ? <p className="text-sm leading-6 text-muted">{hint}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
