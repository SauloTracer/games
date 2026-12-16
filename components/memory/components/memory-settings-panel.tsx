"use client";

import { MEMORY_LEVEL_ORDER, levelLabel, pairCount } from "@/components/memory/game/engine";
import type { MemoryLevel, MemorySettings } from "@/components/memory/game/types";

type MemorySettingsPanelProps = {
  title: string;
  backLabel: string;
  levelLabel: string;
  levelNames: Record<MemoryLevel, string>;
  pairsLabel: string;
  soundLabel: string;
  animationsLabel: string;
  settings: MemorySettings;
  onBack: () => void;
  onFieldChange: <K extends keyof MemorySettings>(field: K, value: MemorySettings[K]) => void;
};

export function MemorySettingsPanel({
  title,
  backLabel,
  levelLabel: levelTitle,
  levelNames,
  pairsLabel,
  soundLabel,
  animationsLabel,
  settings,
  onBack,
  onFieldChange,
}: MemorySettingsPanelProps) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip">
          {backLabel}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <fieldset className="rounded-2xl border border-line bg-ground p-5">
          <legend className="sr-only">{levelTitle}</legend>
          <p aria-hidden="true" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{levelTitle}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MEMORY_LEVEL_ORDER.map((level) => {
              const active = settings.level === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFieldChange("level", level)}
                  className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2 text-sm font-bold transition ${
                    active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  {levelNames[level]}
                  <span className={`text-xs font-semibold ${active ? "text-white/80" : "text-muted"}`}>
                    {levelLabel(level)} · {pairsLabel.replace("{count}", String(pairCount(level)))}
                  </span>
                </button>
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
              checked={settings.animationsEnabled}
              onChange={(event) => onFieldChange("animationsEnabled", event.target.checked)}
            />
            {animationsLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
