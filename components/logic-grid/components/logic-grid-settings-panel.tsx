"use client";

import { useLanguage } from "@/components/language-provider";
import { LOGIC_GRID_LEVELS } from "@/components/logic-grid/game/engine";
import type { LogicGridSettings } from "@/components/logic-grid/game/types";

type LogicGridSettingsPanelProps = {
  settings: LogicGridSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof LogicGridSettings>(field: K, value: LogicGridSettings[K]) => void;
};

export function LogicGridSettingsPanel({ settings, onBack, onFieldChange }: LogicGridSettingsPanelProps) {
  const { t } = useLanguage();
  const toggles = [
    { field: "autoCross", label: t("logicGrid.settings.autoCross") },
    { field: "showMistakes", label: t("logicGrid.settings.showMistakes") },
    { field: "soundEnabled", label: t("logicGrid.settings.sound") },
  ] as const;

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("logicGrid.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("logicGrid.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <fieldset className="rounded-2xl border border-line bg-ground p-5">
          <legend className="sr-only">{t("logicGrid.settings.level")}</legend>
          <p aria-hidden="true" className="text-sm font-semibold text-ink">
            {t("logicGrid.settings.level")}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {LOGIC_GRID_LEVELS.map((level) => {
              const active = settings.level === level;
              return (
                <label
                  key={level}
                  className={`flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-semibold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                    active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  <input
                    type="radio"
                    name="logic-grid-level"
                    value={level}
                    checked={active}
                    onChange={() => onFieldChange("level", level)}
                    className="sr-only"
                  />
                  {t(`logicGrid.levels.${level}`)}
                  <span className={`text-xs font-medium ${active ? "text-white/75" : "text-subtle"}`}>
                    {t(`logicGrid.levelHints.${level}`)}
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-3 text-[13px] leading-snug text-subtle">{t("logicGrid.settings.levelNote")}</p>
        </fieldset>

        <div className="grid gap-2 rounded-2xl border border-line bg-ground p-5">
          {toggles.map(({ field, label }) => (
            <label key={field} className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
              <input type="checkbox" checked={settings[field]} onChange={(event) => onFieldChange(field, event.target.checked)} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
