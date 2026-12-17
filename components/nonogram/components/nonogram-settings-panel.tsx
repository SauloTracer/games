"use client";

import { NONOGRAM_SIZES } from "@/components/nonogram/game/engine";
import type { NonogramSettings, NonogramSize } from "@/components/nonogram/game/types";

type NonogramSettingsPanelProps = {
  title: string;
  backLabel: string;
  sizeLabel: string;
  sizeOptionLabel: (size: NonogramSize) => string;
  soundLabel: string;
  showMistakesLabel: string;
  settings: NonogramSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof NonogramSettings>(field: K, value: NonogramSettings[K]) => void;
};

export function NonogramSettingsPanel({
  title,
  backLabel,
  sizeLabel,
  sizeOptionLabel,
  soundLabel,
  showMistakesLabel,
  settings,
  onBack,
  onFieldChange,
}: NonogramSettingsPanelProps) {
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
        <fieldset className="rounded-2xl border border-line bg-ground p-5">
          <legend className="sr-only">{sizeLabel}</legend>
          <p aria-hidden="true" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
            {sizeLabel}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {NONOGRAM_SIZES.map((size) => {
              const active = settings.size === size;
              return (
                <label
                  key={size}
                  className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-semibold transition ${
                    active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  <input
                    type="radio"
                    name="nonogram-size"
                    value={size}
                    checked={active}
                    onChange={() => onFieldChange("size", size)}
                    className="sr-only"
                  />
                  {sizeOptionLabel(size)}
                </label>
              );
            })}
          </div>
        </fieldset>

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
              checked={settings.showMistakes}
              onChange={(event) => onFieldChange("showMistakes", event.target.checked)}
            />
            {showMistakesLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
