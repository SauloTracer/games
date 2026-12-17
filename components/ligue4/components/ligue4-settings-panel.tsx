"use client";

import { useLanguage } from "@/components/language-provider";
import type { Ligue4Difficulty, Ligue4Mode, Ligue4Settings, Ligue4Starter } from "@/components/ligue4/game/types";

type Ligue4SettingsPanelProps = {
  settings: Ligue4Settings;
  onBack: () => void;
  onFieldChange: <K extends keyof Ligue4Settings>(field: K, value: Ligue4Settings[K]) => void;
};

function Choice<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-line bg-ground p-5">
      <legend className="sr-only">{legend}</legend>
      <p aria-hidden="true" className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">
        {legend}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`inline-flex min-h-11 cursor-pointer items-center rounded-xl border px-4 text-sm font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink ${
              option.value === value ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Ligue4SettingsPanel({ settings, onBack, onFieldChange }: Ligue4SettingsPanelProps) {
  const { t } = useLanguage();

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("ligue4.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("ligue4.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <Choice<Ligue4Mode>
          name="ligue4-mode"
          legend={t("ligue4.settings.mode")}
          value={settings.mode}
          options={(["cpu", "local"] as Ligue4Mode[]).map((value) => ({ value, label: t(`ligue4.mode.${value}`) }))}
          onChange={(value) => onFieldChange("mode", value)}
        />
        {settings.mode === "cpu" ? (
          <>
            <Choice<Ligue4Difficulty>
              name="ligue4-difficulty"
              legend={t("ligue4.settings.difficulty")}
              value={settings.difficulty}
              options={(["easy", "medium", "hard"] as Ligue4Difficulty[]).map((value) => ({
                value,
                label: t(`ligue4.difficulty.${value}`),
              }))}
              onChange={(value) => onFieldChange("difficulty", value)}
            />
            <Choice<Ligue4Starter>
              name="ligue4-starter"
              legend={t("ligue4.settings.starter")}
              value={settings.starter}
              options={(["player", "cpu", "alternate"] as Ligue4Starter[]).map((value) => ({
                value,
                label: t(`ligue4.starter.${value}`),
              }))}
              onChange={(value) => onFieldChange("starter", value)}
            />
          </>
        ) : null}

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
            />
            {t("ligue4.settings.sound")}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.animationsEnabled}
              onChange={(event) => onFieldChange("animationsEnabled", event.target.checked)}
            />
            {t("ligue4.settings.animations")}
          </label>
        </div>
      </div>
    </section>
  );
}
