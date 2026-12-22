"use client";

import { useLanguage } from "@/components/language-provider";
import type { BlackjackRules, BlackjackSettings, BlackjackSpeed } from "@/components/blackjack/game/types";

type BlackjackSettingsPanelProps = {
  settings: BlackjackSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof BlackjackSettings>(field: K, value: BlackjackSettings[K]) => void;
  onRuleChange: <K extends keyof BlackjackRules>(field: K, value: BlackjackRules[K]) => void;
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

export function BlackjackSettingsPanel({ settings, onBack, onFieldChange, onRuleChange }: BlackjackSettingsPanelProps) {
  const { t } = useLanguage();
  const { rules } = settings;
  const card = "flex flex-col gap-4 rounded-2xl border border-line bg-ground p-5";
  const heading = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("blackjack.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("blackjack.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className={card}>
          <div>
            <h3 className={heading}>{t("blackjack.settings.rules")}</h3>
            <p className="mt-1 text-sm text-muted">{t("blackjack.settings.rulesNote")}</p>
          </div>
          <Choice<"1" | "2" | "6">
            name="blackjack-decks"
            legend={t("blackjack.settings.decks")}
            value={String(rules.decks) as "1" | "2" | "6"}
            options={[
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "6", label: "6" },
            ]}
            onChange={(value) => onRuleChange("decks", Number(value) as BlackjackRules["decks"])}
          />
          <Toggle
            label={t("blackjack.settings.hitSoft17")}
            hint={t("blackjack.settings.hitSoft17Hint")}
            checked={rules.hitSoft17}
            onChange={(value) => onRuleChange("hitSoft17", value)}
          />
        </div>
        <div className={card}>
          <h3 className={heading}>{t("blackjack.settings.pace")}</h3>
          <Choice<BlackjackSpeed>
            name="blackjack-speed"
            legend={t("blackjack.settings.speed")}
            value={settings.speed}
            options={(["normal", "fast"] as BlackjackSpeed[]).map((value) => ({ value, label: t(`blackjack.settings.${value}`) }))}
            onChange={(value) => onFieldChange("speed", value)}
          />
          <Toggle label={t("blackjack.settings.sound")} checked={settings.soundEnabled} onChange={(value) => onFieldChange("soundEnabled", value)} />
        </div>
      </div>
    </section>
  );
}
