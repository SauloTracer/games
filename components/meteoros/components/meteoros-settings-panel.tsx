"use client";

import type { MeteorosSettings } from "@/components/meteoros/game/types";

type MeteorosSettingsPanelProps = {
  title: string;
  backLabel: string;
  volumeLabel: string;
  muteLabel: string;
  fireModeLabel: string;
  autoFireLabel: string;
  singleFireLabel: string;
  fireModeHint: string;
  settings: MeteorosSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof MeteorosSettings>(field: K, value: MeteorosSettings[K]) => void;
};

export function MeteorosSettingsPanel({
  title,
  backLabel,
  volumeLabel,
  muteLabel,
  fireModeLabel,
  autoFireLabel,
  singleFireLabel,
  fireModeHint,
  settings,
  onBack,
  onFieldChange,
}: MeteorosSettingsPanelProps) {
  const option = (active: boolean) =>
    `min-h-12 rounded-xl px-4 py-3 font-semibold ${active ? "bg-meteoros text-ink" : "border border-line-strong bg-surface text-ink"}`;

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
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{fireModeLabel}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" aria-pressed={settings.autoFire} onClick={() => onFieldChange("autoFire", true)} className={option(settings.autoFire)}>
              {autoFireLabel}
            </button>
            <button type="button" aria-pressed={!settings.autoFire} onClick={() => onFieldChange("autoFire", false)} className={option(!settings.autoFire)}>
              {singleFireLabel}
            </button>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{fireModeHint}</p>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="block text-xs font-bold uppercase tracking-[0.08em] text-subtle" htmlFor="meteoros-volume">
            {volumeLabel}: {settings.volume}%
          </label>
          <input
            id="meteoros-volume"
            type="range"
            min={0}
            max={100}
            step={5}
            value={settings.volume}
            onChange={(event) => onFieldChange("volume", Number(event.target.value))}
            className="mt-4 w-full accent-meteoros"
          />
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(event) => onFieldChange("muted", event.target.checked)}
              className="h-5 w-5 accent-meteoros"
            />
            {muteLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
