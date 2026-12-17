"use client";

import type { DrawCount, SolitaireSettings } from "@/components/solitaire/game/types";

type SolitaireSettingsPanelProps = {
  title: string;
  backLabel: string;
  drawLabel: string;
  drawOptions: Record<DrawCount, string>;
  drawHint: string;
  soundLabel: string;
  tapLabel: string;
  settings: SolitaireSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof SolitaireSettings>(field: K, value: SolitaireSettings[K]) => void;
};

export function SolitaireSettingsPanel({
  title,
  backLabel,
  drawLabel,
  drawOptions,
  drawHint,
  soundLabel,
  tapLabel,
  settings,
  onBack,
  onFieldChange,
}: SolitaireSettingsPanelProps) {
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
          <p id="solitaire-draw" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
            {drawLabel}
          </p>
          <div role="group" aria-labelledby="solitaire-draw" className="mt-3 grid grid-cols-2 gap-2">
            {([1, 3] as const).map((count) => {
              const active = settings.drawCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFieldChange("drawCount", count)}
                  className={`min-h-12 rounded-xl border px-3 text-sm font-semibold transition ${
                    active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  {drawOptions[count]}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{drawHint}</p>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
              className="accent-solitaire"
            />
            {soundLabel}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.tapToMove}
              onChange={(event) => onFieldChange("tapToMove", event.target.checked)}
              className="accent-solitaire"
            />
            {tapLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
