"use client";

import { Play, Settings, Share2 } from "lucide-react";
import { Segmented } from "@/components/game-layout";
import { useLanguage } from "@/components/language-provider";
import type { Ligue4Difficulty, Ligue4Mode } from "@/components/ligue4/game/types";

const DIFFICULTIES: Ligue4Difficulty[] = ["easy", "medium", "hard"];

type Ligue4MenuProps = {
  mode: Ligue4Mode;
  difficulty: Ligue4Difficulty;
  recordLabels: string[];
  onModeChange: (mode: Ligue4Mode) => void;
  onDifficultyChange: (difficulty: Ligue4Difficulty) => void;
  onPlay: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function Ligue4Menu({
  mode,
  difficulty,
  recordLabels,
  onModeChange,
  onDifficultyChange,
  onPlay,
  onSettings,
  onShare,
}: Ligue4MenuProps) {
  const { t } = useLanguage();

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">
        {t("ligue4.menu.subtitle")}
      </p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{t("ligue4.menu.tagline")}</p>

      <div className="flex flex-col items-center gap-3">
        <Segmented
          label={t("ligue4.settings.mode")}
          options={(["cpu", "local"] as Ligue4Mode[]).map((value) => ({
            key: value,
            label: t(`ligue4.mode.${value}`),
            active: mode === value,
            onClick: () => onModeChange(value),
          }))}
        />
        {mode === "cpu" ? (
          <Segmented
            label={t("ligue4.settings.difficulty")}
            options={DIFFICULTIES.map((value) => ({
              key: value,
              label: t(`ligue4.difficulty.${value}`),
              active: difficulty === value,
              onClick: () => onDifficultyChange(value),
            }))}
          />
        ) : null}
      </div>

      {recordLabels.length ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {recordLabels.map((label, index) => (
            <span
              key={label}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                index === 0 ? "bg-ligue4-soft text-ligue4-ink" : "bg-chip text-ink"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      ) : null}

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlay}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ligue4 px-6 text-base font-bold text-white transition hover:brightness-95 min-[900px]:col-span-1"
        >
          <Play size={18} aria-hidden="true" />
          {t("ligue4.menu.play")}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Settings size={18} aria-hidden="true" />
          {t("ligue4.menu.settings")}
        </button>
        <button
          type="button"
          onClick={onShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Share2 size={18} aria-hidden="true" />
          {t("ligue4.menu.share")}
        </button>
      </div>
    </div>
  );
}
