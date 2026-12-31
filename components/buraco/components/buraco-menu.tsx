"use client";

import { ChevronDown, Play, RotateCcw, Settings } from "lucide-react";
import { useState } from "react";
import { BuracoRulesForm, BuracoRulesSummary } from "@/components/buraco/components/buraco-rules-form";
import { VARIANTS, variantOf } from "@/components/buraco/game/engine";
import type { BuracoDifficulty, BuracoMode, BuracoRules, BuracoSettings, BuracoVariant, Target } from "@/components/buraco/game/types";
import { Segmented } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";

type BuracoMenuProps = {
  settings: BuracoSettings;
  canResume: boolean;
  onFieldChange: <K extends keyof BuracoSettings>(field: K, value: BuracoSettings[K]) => void;
  onRulesChange: (changes: Partial<BuracoRules>) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
};

export function BuracoMenu({ settings, canResume, onFieldChange, onRulesChange, onPlay, onResume, onSettings }: BuracoMenuProps) {
  const { t } = useLanguage();
  const variant = variantOf(settings.rules);
  const [editing, setEditing] = useState(false);
  const secondary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip";
  const primary =
    "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-buraco px-6 text-base font-bold text-white transition hover:brightness-95";
  const row = "flex flex-col items-center gap-2";
  const title = "font-semibold text-ink";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-3 text-center min-[900px]:min-h-[480px] min-[900px]:py-6">
      <p className="max-w-xl text-base leading-7 text-muted max-[899px]:hidden">{t("buraco.menu.subtitle")}</p>

      <div className="flex w-full max-w-lg flex-col items-center gap-4">
        <div className={row}>
          <p className={title}>{t("buraco.menu.mode")}</p>
          <Segmented
            label={t("buraco.menu.mode")}
            options={(["solo", "pairs"] as BuracoMode[]).map((value) => ({
              key: value,
              label: t(`buraco.mode.${value}`),
              active: settings.mode === value,
              onClick: () => onFieldChange("mode", value),
            }))}
          />
          <p className="text-sm text-muted">{t(`buraco.menu.${settings.mode}Hint`)}</p>
        </div>
        <div className={row}>
          <p className={title}>{t("buraco.menu.variant")}</p>
          <Segmented
            label={t("buraco.menu.variant")}
            options={(Object.keys(VARIANTS) as BuracoVariant[]).map((value) => ({
              key: value,
              label: t(`buraco.variant.${value}`),
              active: variant === value,
              onClick: () => onRulesChange(VARIANTS[value]),
            }))}
          />
          <p className="max-w-md text-sm text-muted sm:min-h-10">{t(`buraco.menu.${variant ?? "custom"}Hint`)}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-4">
          <div className={row}>
            <p className={title}>{t("buraco.settings.target")}</p>
            <Segmented
              label={t("buraco.settings.target")}
              options={([0, 1500, 3000] as Target[]).map((value) => ({
                key: String(value),
                label: t(`buraco.target.${value}`),
                active: settings.rules.target === value,
                onClick: () => onRulesChange({ target: value }),
              }))}
            />
          </div>
          <div className={row}>
            <p className={title}>{t("buraco.settings.difficulty")}</p>
            <Segmented
              label={t("buraco.settings.difficulty")}
              options={(["easy", "hard"] as BuracoDifficulty[]).map((value) => ({
                key: value,
                label: t(`buraco.difficulty.${value}`),
                active: settings.difficulty === value,
                onClick: () => onFieldChange("difficulty", value),
              }))}
            />
          </div>
        </div>
      </div>

      <div className="flex w-full max-w-2xl flex-col gap-3 rounded-2xl border border-line bg-ground p-3 text-left sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-ink">
            {t("buraco.menu.matchRules")} · {t(`buraco.variant.${variant ?? "custom"}`)}
          </h2>
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 text-sm font-semibold text-ink hover:bg-chip"
          >
            {t(editing ? "buraco.menu.closeRules" : "buraco.menu.customize")}
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${editing ? "rotate-180" : ""}`} />
          </button>
        </div>
        {editing ? <BuracoRulesForm rules={settings.rules} onChange={onRulesChange} /> : <BuracoRulesSummary rules={settings.rules} />}
      </div>

      <div className="grid w-full max-w-sm gap-2.5">
        {canResume ? (
          <button type="button" onClick={onResume} className={primary}>
            <Play size={18} aria-hidden="true" />
            {t("buraco.menu.resume")}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} className={canResume ? secondary : primary}>
          {canResume ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {canResume ? t("buraco.menu.newGame") : t("buraco.menu.play")}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {t("buraco.menu.rules")}
        </button>
      </div>
    </div>
  );
}
