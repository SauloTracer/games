"use client";

import { useLanguage } from "@/components/language-provider";
import type { LudoExit, LudoRules, LudoSettings, LudoSpeed } from "@/components/ludo/game/types";

type LudoSettingsPanelProps = {
  settings: LudoSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof LudoSettings>(field: K, value: LudoSettings[K]) => void;
  onRuleChange: <K extends keyof LudoRules>(field: K, value: LudoRules[K]) => void;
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

export function LudoSettingsPanel({ settings, onBack, onFieldChange, onRuleChange }: LudoSettingsPanelProps) {
  const { t } = useLanguage();
  const { rules } = settings;
  const card = "flex flex-col gap-4 rounded-2xl border border-line bg-ground p-5";
  const heading = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("ludo.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("ludo.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className={card}>
          <div>
            <h3 className={heading}>{t("ludo.settings.rules")}</h3>
            <p className="mt-1 text-sm text-muted">{t("ludo.settings.rulesNote")}</p>
          </div>
          <Choice<"2" | "4">
            name="ludo-pieces"
            legend={t("ludo.settings.pieces")}
            value={rules.pieces === 2 ? "2" : "4"}
            options={[
              { value: "4", label: t("ludo.settings.pieces4") },
              { value: "2", label: t("ludo.settings.pieces2") },
            ]}
            onChange={(value) => onRuleChange("pieces", value === "2" ? 2 : 4)}
          />
          <Choice<LudoExit>
            name="ludo-exit"
            legend={t("ludo.settings.exit")}
            value={rules.exitOn}
            options={[
              { value: "six", label: t("ludo.settings.exitSix") },
              { value: "oneOrSix", label: t("ludo.settings.exitOneOrSix") },
            ]}
            onChange={(value) => onRuleChange("exitOn", value)}
          />
          <Toggle
            label={t("ludo.settings.barriers")}
            hint={t("ludo.settings.barriersHint")}
            checked={rules.barriers}
            onChange={(value) => onRuleChange("barriers", value)}
          />
          <Toggle
            label={t("ludo.settings.bonus")}
            hint={t("ludo.settings.bonusHint")}
            checked={rules.bonusRoll}
            onChange={(value) => onRuleChange("bonusRoll", value)}
          />
        </div>
        <div className={card}>
          <h3 className={heading}>{t("ludo.settings.pace")}</h3>
          <Choice<LudoSpeed>
            name="ludo-speed"
            legend={t("ludo.settings.speed")}
            value={settings.speed}
            options={(["normal", "fast"] as LudoSpeed[]).map((value) => ({ value, label: t(`ludo.settings.${value}`) }))}
            onChange={(value) => onFieldChange("speed", value)}
          />
          <Toggle label={t("ludo.settings.autoMove")} checked={settings.autoMove} onChange={(value) => onFieldChange("autoMove", value)} />
          <Toggle label={t("ludo.settings.sound")} checked={settings.soundEnabled} onChange={(value) => onFieldChange("soundEnabled", value)} />
        </div>
      </div>
    </section>
  );
}
