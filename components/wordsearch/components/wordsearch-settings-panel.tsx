"use client";

import { Segmented } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import type { WordsearchDifficulty, WordsearchSettings } from "@/components/wordsearch/game/types";
import { WORDSEARCH_THEMES } from "@/components/wordsearch/game/words";

const DIFFICULTIES: WordsearchDifficulty[] = ["easy", "medium", "hard"];

type WordsearchSettingsPanelProps = {
  settings: WordsearchSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof WordsearchSettings>(field: K, value: WordsearchSettings[K]) => void;
};

export function WordsearchSettingsPanel({ settings, onBack, onFieldChange }: WordsearchSettingsPanelProps) {
  const { t } = useLanguage();

  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{t("wordsearch.settings.title")}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {t("wordsearch.settings.back")}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{t("wordsearch.settings.difficulty")}</p>
          <Segmented
            label={t("wordsearch.settings.difficulty")}
            options={DIFFICULTIES.map((difficulty) => ({
              key: difficulty,
              label: t(`wordsearch.difficulty.${difficulty}`),
              active: settings.difficulty === difficulty,
              onClick: () => onFieldChange("difficulty", difficulty),
            }))}
          />
          <p className="text-sm leading-6 text-muted">{t(`wordsearch.difficultyHint.${settings.difficulty}`)}</p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-ground p-5">
          <label className="text-xs font-bold uppercase tracking-[0.08em] text-subtle" htmlFor="wordsearch-theme">
            {t("wordsearch.settings.theme")}
          </label>
          <select
            id="wordsearch-theme"
            value={settings.theme}
            onChange={(event) => onFieldChange("theme", event.target.value as WordsearchSettings["theme"])}
            className="h-11 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink"
          >
            <option value="random">{t("wordsearch.themes.random")}</option>
            {WORDSEARCH_THEMES.map((theme) => (
              <option key={theme} value={theme}>
                {t(`wordsearch.themes.${theme}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
            />
            {t("wordsearch.settings.sound")}
          </label>
        </div>
      </div>
    </section>
  );
}
