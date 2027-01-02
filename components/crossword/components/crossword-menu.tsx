"use client";

import { CalendarDays, Play, RotateCcw, Settings } from "lucide-react";
import type { CrosswordDifficulty } from "@/components/crossword/game/types";

type CrosswordMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  dailyLabel: string;
  continueLabel: string;
  settingsLabel: string;
  difficultyTitle: string;
  difficulty: CrosswordDifficulty;
  difficultyOptions: { value: CrosswordDifficulty; label: string; detail: string }[];
  stats: string[];
  hasSave: boolean;
  generating: boolean;
  onDifficulty: (difficulty: CrosswordDifficulty) => void;
  onPlay: () => void;
  onDaily: () => void;
  onContinue: () => void;
  onSettings: () => void;
};

export function CrosswordMenu({
  subtitle,
  tagline,
  playLabel,
  dailyLabel,
  continueLabel,
  settingsLabel,
  difficultyTitle,
  difficulty,
  difficultyOptions,
  stats,
  hasSave,
  generating,
  onDifficulty,
  onPlay,
  onDaily,
  onContinue,
  onSettings,
}: CrosswordMenuProps) {
  const secondary =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip disabled:opacity-60";
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>

      <div role="group" aria-label={difficultyTitle} className="grid w-full max-w-sm grid-cols-3 gap-2">
        {difficultyOptions.map((option) => {
          const active = option.value === difficulty;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onDifficulty(option.value)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-1.5 transition ${
                active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
              }`}
            >
              <span className="text-[15px] font-bold">{option.label}</span>
              <span className={`text-xs font-semibold ${active ? "text-white/75" : "text-subtle"}`}>{option.detail}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {stats.map((stat, index) => (
          <span
            key={stat}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${index === 0 ? "bg-crossword-soft text-crossword-ink" : "bg-chip text-ink"}`}
          >
            {stat}
          </span>
        ))}
      </div>

      <div className="grid w-full max-w-sm grid-cols-1 gap-3">
        <button
          type="button"
          onClick={onPlay}
          disabled={generating}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-crossword px-6 text-base font-bold text-ink transition hover:brightness-95 disabled:opacity-70"
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        {hasSave ? (
          <button type="button" onClick={onContinue} disabled={generating} className={secondary}>
            <RotateCcw size={18} aria-hidden="true" />
            {continueLabel}
          </button>
        ) : null}
        <button type="button" onClick={onDaily} disabled={generating} className={secondary}>
          <CalendarDays size={18} aria-hidden="true" />
          {dailyLabel}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
      </div>
    </div>
  );
}
