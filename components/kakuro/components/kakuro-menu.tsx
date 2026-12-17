"use client";

import { Play, RotateCcw, Settings } from "lucide-react";
import type { KakuroDifficulty } from "@/components/kakuro/game/types";

type KakuroMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  continueLabel: string;
  settingsLabel: string;
  difficultyTitle: string;
  difficulty: KakuroDifficulty;
  difficultyOptions: { value: KakuroDifficulty; label: string; detail: string }[];
  bestTimeLabel: string;
  solvedLabel: string;
  hasSave: boolean;
  generating: boolean;
  generatingLabel: string;
  onDifficulty: (difficulty: KakuroDifficulty) => void;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
};

export function KakuroMenu({
  subtitle,
  tagline,
  playLabel,
  continueLabel,
  settingsLabel,
  difficultyTitle,
  difficulty,
  difficultyOptions,
  bestTimeLabel,
  solvedLabel,
  hasSave,
  generating,
  generatingLabel,
  onDifficulty,
  onPlay,
  onContinue,
  onSettings,
}: KakuroMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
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
        <span className="rounded-lg bg-kakuro-soft px-3 py-1.5 text-sm font-semibold text-kakuro-ink">{bestTimeLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{solvedLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-1 gap-3">
        <button
          type="button"
          onClick={onPlay}
          disabled={generating}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-kakuro px-6 text-base font-bold text-ink transition hover:brightness-95 disabled:opacity-70"
        >
          <Play size={18} aria-hidden="true" />
          {generating ? generatingLabel : playLabel}
        </button>
        {hasSave ? (
          <button
            type="button"
            onClick={onContinue}
            disabled={generating}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {continueLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition hover:bg-chip"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
      </div>
    </div>
  );
}
