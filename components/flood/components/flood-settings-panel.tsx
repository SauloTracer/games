"use client";

import type { FloodSettings } from "@/components/flood/game/types";

type FloodSettingsPanelProps = {
  title: string;
  backLabel: string;
  levelLabel: string;
  levels: { id: string; label: string; detail: string; active: boolean; onSelect: () => void }[];
  soundLabel: string;
  animationsLabel: string;
  symbolsLabel: string;
  symbolsHint: string;
  settings: FloodSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof FloodSettings>(field: K, value: FloodSettings[K]) => void;
};

export function FloodSettingsPanel({
  title,
  backLabel,
  levelLabel,
  levels,
  soundLabel,
  animationsLabel,
  symbolsLabel,
  symbolsHint,
  settings,
  onBack,
  onFieldChange,
}: FloodSettingsPanelProps) {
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

      <div className="mt-6 grid gap-4">
        <div className="rounded-2xl border border-line bg-ground p-5">
          <p id="flood-level-label" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
            {levelLabel}
          </p>
          <div role="group" aria-labelledby="flood-level-label" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {levels.map((level) => (
              <button
                key={level.id}
                type="button"
                aria-pressed={level.active}
                onClick={level.onSelect}
                className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-2 transition ${
                  level.active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                }`}
              >
                <span className="text-sm font-bold">{level.label}</span>
                <span className={`text-xs font-semibold ${level.active ? "text-white/75" : "text-subtle"}`}>{level.detail}</span>
              </button>
            ))}
          </div>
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
              checked={settings.animationsEnabled}
              onChange={(event) => onFieldChange("animationsEnabled", event.target.checked)}
            />
            {animationsLabel}
          </label>
          <label className="mt-4 flex min-h-11 items-start gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              className="mt-1"
              checked={settings.symbolsEnabled}
              onChange={(event) => onFieldChange("symbolsEnabled", event.target.checked)}
            />
            <span className="flex flex-col gap-0.5">
              {symbolsLabel}
              <span className="text-[13px] font-medium text-muted">{symbolsHint}</span>
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}
