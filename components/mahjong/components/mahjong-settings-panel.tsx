"use client";

import type { MahjongSettings } from "@/components/mahjong/game/types";

type MahjongSettingsPanelProps = {
  title: string;
  backLabel: string;
  soundLabel: string;
  highlightLabel: string;
  highlightHelp: string;
  settings: MahjongSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof MahjongSettings>(field: K, value: MahjongSettings[K]) => void;
};

export function MahjongSettingsPanel({
  title,
  backLabel,
  soundLabel,
  highlightLabel,
  highlightHelp,
  settings,
  onBack,
  onFieldChange,
}: MahjongSettingsPanelProps) {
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

      <div className="mt-6 rounded-2xl border border-line bg-ground p-5">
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
            checked={settings.highlightFree}
            onChange={(event) => onFieldChange("highlightFree", event.target.checked)}
          />
          {highlightLabel}
        </label>
        <p className="mt-1 pl-7 text-sm leading-6 text-muted">{highlightHelp}</p>
      </div>
    </section>
  );
}
