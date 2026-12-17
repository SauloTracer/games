"use client";

import type { BallSpeed, BreakoutSettings } from "@/components/breakout/game/types";

type BreakoutSettingsPanelProps = {
  title: string;
  backLabel: string;
  speedLabel: string;
  speedOptions: Record<BallSpeed, string>;
  volumeLabel: string;
  muteLabel: string;
  settings: BreakoutSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof BreakoutSettings>(field: K, value: BreakoutSettings[K]) => void;
};

const SPEEDS: BallSpeed[] = ["slow", "normal", "fast"];

export function BreakoutSettingsPanel({
  title,
  backLabel,
  speedLabel,
  speedOptions,
  volumeLabel,
  muteLabel,
  settings,
  onBack,
  onFieldChange,
}: BreakoutSettingsPanelProps) {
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
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{speedLabel}</p>
          <div role="group" aria-label={speedLabel} className="mt-4 grid grid-cols-3 gap-2">
            {SPEEDS.map((speed) => (
              <button
                key={speed}
                type="button"
                aria-pressed={settings.ballSpeed === speed}
                onClick={() => onFieldChange("ballSpeed", speed)}
                className={`min-h-12 rounded-xl px-3 py-3 font-semibold ${
                  settings.ballSpeed === speed ? "bg-breakout text-ink" : "border border-line-strong bg-surface text-ink"
                }`}
              >
                {speedOptions[speed]}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="block text-xs font-bold uppercase tracking-[0.08em] text-subtle" htmlFor="breakout-volume">
            {volumeLabel}: {settings.volume}%
          </label>
          <input
            id="breakout-volume"
            type="range"
            min={0}
            max={100}
            value={settings.volume}
            onChange={(event) => onFieldChange("volume", Number(event.target.value))}
            className="mt-4 w-full accent-breakout"
          />
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input type="checkbox" checked={settings.muted} onChange={(event) => onFieldChange("muted", event.target.checked)} />
            {muteLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
