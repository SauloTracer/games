"use client";

import { useLanguage } from "@/components/language-provider";
import type { PokerBlindPace, PokerSettings, PokerSpeed } from "@/components/poker/game/types";

type PokerSettingsPanelProps = {
  settings: PokerSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof PokerSettings>(field: K, value: PokerSettings[K]) => void;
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
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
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

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 shrink-0" />
      <span>
        {label}
        {hint ? <span className="block font-normal text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function PokerSettingsPanel({ settings, onBack, onFieldChange }: PokerSettingsPanelProps) {
  const { t } = useLanguage();
  const card = "flex flex-col gap-4 rounded-2xl border border-line bg-ground p-5";
  const heading = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("poker.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("poker.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className={card}>
          <div>
            <h3 className={heading}>{t("poker.settings.rules")}</h3>
            <p className="mt-1 text-sm text-muted">{t("poker.settings.rulesNote")}</p>
          </div>
          <Choice<PokerBlindPace>
            name="poker-blinds"
            legend={t("poker.settings.blinds")}
            value={settings.blindPace}
            options={(["fast", "normal", "fixed"] as PokerBlindPace[]).map((value) => ({
              value,
              label: t(`poker.settings.blindPace.${value}`),
            }))}
            onChange={(value) => onFieldChange("blindPace", value)}
          />
        </div>
        <div className={card}>
          <h3 className={heading}>{t("poker.settings.pace")}</h3>
          <Choice<PokerSpeed>
            name="poker-speed"
            legend={t("poker.settings.speed")}
            value={settings.speed}
            options={(["normal", "fast"] as PokerSpeed[]).map((value) => ({ value, label: t(`poker.settings.${value}`) }))}
            onChange={(value) => onFieldChange("speed", value)}
          />
          <Toggle
            label={t("poker.settings.showHandName")}
            hint={t("poker.settings.showHandNameHint")}
            checked={settings.showHandName}
            onChange={(value) => onFieldChange("showHandName", value)}
          />
          <Toggle label={t("poker.settings.sound")} checked={settings.soundEnabled} onChange={(value) => onFieldChange("soundEnabled", value)} />
        </div>
      </div>
    </section>
  );
}
