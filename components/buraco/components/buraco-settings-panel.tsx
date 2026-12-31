"use client";

import { Choice, Toggle } from "@/components/buraco/components/buraco-fields";
import { BuracoPresets, BuracoRulesForm } from "@/components/buraco/components/buraco-rules-form";
import type { BuracoRules, BuracoSettings, BuracoSpeed } from "@/components/buraco/game/types";
import { useLanguage } from "@/components/language-provider";

type BuracoSettingsPanelProps = {
  settings: BuracoSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof BuracoSettings>(field: K, value: BuracoSettings[K]) => void;
  onRulesChange: (changes: Partial<BuracoRules>) => void;
};

export function BuracoSettingsPanel({ settings, onBack, onFieldChange, onRulesChange }: BuracoSettingsPanelProps) {
  const { t } = useLanguage();
  const { rules } = settings;
  const card = "flex flex-col gap-4 rounded-2xl border border-line bg-ground p-3 sm:p-5";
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
            <h3 className={heading}>{t("buraco.settings.rules")}</h3>
            <p className="mt-1 text-sm text-muted">{t("buraco.settings.rulesNote")}</p>
          </div>
          <BuracoPresets name="buraco-preset" rules={rules} onChange={onRulesChange} />
          <BuracoRulesForm rules={rules} onChange={onRulesChange} withTarget />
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
