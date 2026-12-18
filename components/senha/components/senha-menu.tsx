"use client";

import { Play, RotateCcw, Settings, Share2 } from "lucide-react";
import { Segmented } from "@/components/game-layout";
import type { SenhaDifficulty } from "@/components/senha/game/types";

type SenhaMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  playLabel: string;
  resumeLabel: string;
  settingsLabel: string;
  shareLabel: string;
  difficultyLabel: string;
  difficultyOptions: { key: SenhaDifficulty; label: string }[];
  difficulty: SenhaDifficulty;
  difficultyHint: string;
  bestAttemptsLabel: string;
  winsLabel: string;
  canResume: boolean;
  onDifficulty: (difficulty: SenhaDifficulty) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
  onShare: () => void;
};

const secondaryClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base";

export function SenhaMenu({
  subtitle,
  tagline,
  playLabel,
  resumeLabel,
  settingsLabel,
  shareLabel,
  difficultyLabel,
  difficultyOptions,
  difficulty,
  difficultyHint,
  bestAttemptsLabel,
  winsLabel,
  canResume,
  onDifficulty,
  onPlay,
  onResume,
  onSettings,
  onShare,
}: SenhaMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>

      <div className="flex flex-col items-center gap-2">
        <Segmented
          label={difficultyLabel}
          options={difficultyOptions.map((option) => ({
            key: option.key,
            label: option.label,
            active: option.key === difficulty,
            onClick: () => onDifficulty(option.key),
          }))}
        />
        <p className="text-sm text-muted">{difficultyHint}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-senha-soft px-3 py-1.5 text-sm font-semibold text-senha-ink">{bestAttemptsLabel}</span>
        <span className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{winsLabel}</span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        {canResume ? (
          <button
            type="button"
            onClick={onResume}
            className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-senha px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {resumeLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onPlay}
          className={
            canResume
              ? `col-span-2 min-[900px]:col-span-1 ${secondaryClass}`
              : "col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-senha px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
          }
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        <button type="button" onClick={onSettings} className={secondaryClass}>
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button type="button" onClick={onShare} className={secondaryClass}>
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}
