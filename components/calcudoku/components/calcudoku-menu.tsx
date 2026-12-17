"use client";

import { Play, RotateCcw, Settings, Share2 } from "lucide-react";
import type { CalcudokuDifficulty } from "@/components/calcudoku/game/types";

type CalcudokuMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  difficultyLabel: string;
  difficulties: { value: CalcudokuDifficulty; label: string; detail: string }[];
  difficulty: CalcudokuDifficulty;
  playLabel: string;
  resumeLabel: string;
  settingsLabel: string;
  shareLabel: string;
  bestTimeLabel: string;
  solvedLabel: string;
  canResume: boolean;
  onDifficultyChange: (difficulty: CalcudokuDifficulty) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function CalcudokuMenu({
  subtitle,
  tagline,
  difficultyLabel,
  difficulties,
  difficulty,
  playLabel,
  resumeLabel,
  settingsLabel,
  shareLabel,
  bestTimeLabel,
  solvedLabel,
  canResume,
  onDifficultyChange,
  onPlay,
  onResume,
  onSettings,
  onShare,
}: CalcudokuMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>

      <div role="radiogroup" aria-label={difficultyLabel} className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
        {difficulties.map((option) => {
          const active = option.value === difficulty;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onDifficultyChange(option.value)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition ${
                active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
              }`}
            >
              <span className="text-sm font-bold">{option.label}</span>
              <span className={`text-xs font-semibold ${active ? "text-white/75" : "text-subtle"}`}>{option.detail}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-calcudoku-soft px-3 py-1.5 text-sm font-semibold text-calcudoku-ink">{bestTimeLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{solvedLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        <button
          type="button"
          onClick={onPlay}
          className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-calcudoku px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        {canResume ? (
          <button
            type="button"
            onClick={onResume}
            className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip min-[900px]:col-span-1"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {resumeLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button
          type="button"
          onClick={onShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}
