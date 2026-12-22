"use client";

import { variantOf } from "@/components/buraco/game/engine";
import type { BuracoRules, BuracoSettings, BuracoSpeed, GoOutRule, PileRule, SetsRule } from "@/components/buraco/game/types";
import { useLanguage } from "@/components/language-provider";

type BuracoSettingsPanelProps = {
  settings: BuracoSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof BuracoSettings>(field: K, value: BuracoSettings[K]) => void;
  onRulesChange: (changes: Partial<BuracoRules>) => void;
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

export function BuracoSettingsPanel({ settings, onBack, onFieldChange, onRulesChange }: BuracoSettingsPanelProps) {
  const { t } = useLanguage();
  const { rules } = settings;
  const card = "flex flex-col gap-4 rounded-2xl border border-line bg-ground p-5";
  const heading = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("buraco.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("buraco.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className={card}>
          <div>
            <h3 className={heading}>
              {t("buraco.settings.rules")} · {t(`buraco.variant.${variantOf(rules) ?? "custom"}`)}
            </h3>
            <p className="mt-1 text-sm text-muted">{t("buraco.settings.rulesNote")}</p>
          </div>
          <Choice<PileRule>
            name="buraco-pile"
            legend={t("buraco.settings.pile")}
            value={rules.pile}
            options={(["free", "table", "hand"] as PileRule[]).map((value) => ({ value, label: t(`buraco.settings.pile_${value}`) }))}
            onChange={(pile) => onRulesChange({ pile })}
          />
          <Choice<"yes" | "no">
            name="buraco-visible"
            legend={t("buraco.settings.pileVisible")}
            value={rules.pileVisible ? "yes" : "no"}
            options={[
              { value: "yes", label: t("buraco.settings.visibleAll") },
              { value: "no", label: t("buraco.settings.visibleTop") },
            ]}
            onChange={(value) => onRulesChange({ pileVisible: value === "yes" })}
          />
          <Choice<SetsRule>
            name="buraco-sets"
            legend={t("buraco.settings.sets")}
            value={rules.sets}
            options={(["none", "aces", "all"] as SetsRule[]).map((value) => ({ value, label: t(`buraco.settings.sets_${value}`) }))}
            onChange={(sets) => onRulesChange({ sets })}
          />
          <Choice<GoOutRule>
            name="buraco-go-out"
            legend={t("buraco.settings.goOut")}
            value={rules.goOut}
            options={(["clean", "any"] as GoOutRule[]).map((value) => ({ value, label: t(`buraco.settings.goOut_${value}`) }))}
            onChange={(goOut) => onRulesChange({ goOut })}
          />
          <Toggle
            label={t("buraco.settings.jokers")}
            hint={t("buraco.settings.jokersHint")}
            checked={rules.jokers}
            onChange={(jokers) => onRulesChange({ jokers })}
          />
          <Toggle
            label={t("buraco.settings.royal")}
            hint={t("buraco.settings.royalHint")}
            checked={rules.royal}
            onChange={(royal) => onRulesChange({ royal })}
          />
          <Toggle
            label={t("buraco.settings.vulnerable")}
            hint={t("buraco.settings.vulnerableHint")}
            checked={rules.vulnerable}
            onChange={(vulnerable) => onRulesChange({ vulnerable })}
          />
        </div>
        <div className={card}>
          <h3 className={heading}>{t("buraco.settings.pace")}</h3>
          <Choice<BuracoSpeed>
            name="buraco-speed"
            legend={t("buraco.settings.speed")}
            value={settings.speed}
            options={(["normal", "fast"] as BuracoSpeed[]).map((value) => ({ value, label: t(`buraco.settings.${value}`) }))}
            onChange={(value) => onFieldChange("speed", value)}
          />
          <Toggle label={t("buraco.settings.sound")} checked={settings.soundEnabled} onChange={(value) => onFieldChange("soundEnabled", value)} />
        </div>
      </div>
    </section>
  );
}
