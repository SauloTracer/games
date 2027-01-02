"use client";

import { DifficultyPicker, type DifficultyOption } from "@/components/bottles/components/difficulty-picker";
import type { BottlesSettings } from "@/components/bottles/game/types";
import { useLanguage } from "@/components/language-provider";

type BottlesSettingsPanelProps = {
  settings: BottlesSettings;
  options: DifficultyOption[];
  onBack: () => void;
  onFieldChange: <K extends keyof BottlesSettings>(field: K, value: BottlesSettings[K]) => void;
};

export function BottlesSettingsPanel({ settings, options, onBack, onFieldChange }: BottlesSettingsPanelProps) {
  const { t } = useLanguage();
  const toggles = [
    { field: "soundEnabled", label: t("bottles.settings.sound"), hint: null },
    { field: "animationsEnabled", label: t("bottles.settings.animations"), hint: null },
    { field: "symbolsEnabled", label: t("bottles.settings.symbols"), hint: t("bottles.settings.symbolsHint") },
  ] as const;

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("chrome.settings")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("bottles.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.08em] text-subtle">{t("bottles.settings.difficulty")}</p>
          <DifficultyPicker label={t("bottles.settings.difficulty")} options={options} />
          <p className="mt-3 text-sm leading-5 text-muted">{t("bottles.settings.difficultyNote")}</p>
        </div>

        <div className="grid gap-3 rounded-2xl border border-line bg-ground p-5">
          {toggles.map(({ field, label, hint }) => (
            <label key={field} className="flex min-h-11 items-start gap-3 py-2 text-sm font-semibold text-ink">
              <input
                type="checkbox"
                className="mt-1 accent-bottles"
                checked={settings[field]}
                onChange={(event) => onFieldChange(field, event.target.checked)}
              />
              <span className="flex flex-col gap-0.5">
                {label}
                {hint ? <span className="font-normal leading-5 text-muted">{hint}</span> : null}
              </span>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
