"use client";

import { ChevronLeft, ChevronRight, Play, RotateCcw, Settings } from "lucide-react";
import { BottlesThumb } from "@/components/bottles/components/bottles-thumb";
import { DifficultyPicker, type DifficultyOption } from "@/components/bottles/components/difficulty-picker";
import { useLanguage } from "@/components/language-provider";

type BottlesMenuProps = {
  options: DifficultyOption[];
  level: number;
  unlocked: number;
  levelLabel: string;
  levelNote: string;
  /** Texto do botão de continuar, quando há partida em andamento. */
  resumeLabel: string | null;
  onLevelChange: (level: number) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
};

export function BottlesMenu({
  options,
  level,
  unlocked,
  levelLabel,
  levelNote,
  resumeLabel,
  onLevelChange,
  onPlay,
  onResume,
  onSettings,
}: BottlesMenuProps) {
  const { t } = useLanguage();
  const step =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface text-ink transition hover:bg-chip disabled:cursor-not-allowed disabled:opacity-40";
  const primary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-bottles px-6 text-base font-bold text-white transition hover:brightness-95";
  const secondary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px]">
      <div className="rounded-2xl bg-bottles-soft p-4">
        <BottlesThumb />
      </div>
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{t("bottles.menu.subtitle")}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{t("bottles.menu.tagline")}</p>

      <DifficultyPicker label={t("bottles.settings.difficulty")} options={options} />

      <div className="flex w-full max-w-sm items-center gap-3">
        <button type="button" className={step} aria-label={t("bottles.menu.previous")} disabled={level <= 1} onClick={() => onLevelChange(level - 1)}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="flex-1" aria-live="polite">
          <p className="font-display text-2xl font-extrabold leading-tight text-ink">{levelLabel}</p>
          <p className="text-sm font-semibold text-muted">{levelNote}</p>
        </div>
        <button type="button" className={step} aria-label={t("bottles.menu.following")} disabled={level >= unlocked} onClick={() => onLevelChange(level + 1)}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="grid w-full max-w-sm gap-3">
        {resumeLabel ? (
          <button type="button" onClick={onResume} className={primary}>
            <Play size={18} aria-hidden="true" />
            {resumeLabel}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} className={resumeLabel ? secondary : primary}>
          {resumeLabel ? <RotateCcw size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          {t("bottles.menu.play").replace("{level}", levelLabel)}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {t("chrome.settings")}
        </button>
      </div>
    </div>
  );
}
