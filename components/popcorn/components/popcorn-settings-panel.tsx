"use client";

import { useLanguage } from "@/components/language-provider";
import type { PopcornDifficulty, PopcornSettings } from "@/components/popcorn/game/types";

type PopcornSettingsPanelProps = {
  settings: PopcornSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof PopcornSettings>(field: K, value: PopcornSettings[K]) => void;
};

const DIFFICULTIES: PopcornDifficulty[] = ["easy", "normal", "hard"];

export function PopcornSettingsPanel({ settings, onBack, onFieldChange }: PopcornSettingsPanelProps) {
  const { t } = useLanguage();
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("popcorn.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("popcorn.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{t("popcorn.settings.difficulty")}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {DIFFICULTIES.map((difficulty) => {
              const active = settings.difficulty === difficulty;
              return (
                <button
                  key={difficulty}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFieldChange("difficulty", difficulty)}
                  className={`min-h-12 rounded-xl px-4 py-3 font-semibold ${active ? "bg-popcorn text-white" : "border border-line-strong bg-surface text-ink"}`}
                >
                  {t(`popcorn.settings.${difficulty}`)}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">{t(`popcorn.settings.${settings.difficulty}Hint`)}</p>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="block text-xs font-bold uppercase tracking-[0.08em] text-subtle" htmlFor="popcorn-volume">
            {t("popcorn.settings.volume")}: {settings.volume}%
          </label>
          <input
            id="popcorn-volume"
            type="range"
            min={0}
            max={100}
            step={5}
            value={settings.volume}
            onChange={(event) => onFieldChange("volume", Number(event.target.value))}
            className="mt-4 w-full accent-popcorn"
          />
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(event) => onFieldChange("muted", event.target.checked)}
              className="h-5 w-5 accent-popcorn"
            />
            {t("popcorn.settings.mute")}
          </label>
        </div>
      </div>
    </section>
  );
}
