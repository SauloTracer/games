"use client";

import { Play, RotateCcw, Settings } from "lucide-react";
import { ShipShape } from "@/components/naval/components/ship-shape";
import type { NavalDifficulty } from "@/components/naval/game/types";

type NavalMenuProps = {
  difficulty: NavalDifficulty;
  difficultyOptions: { value: NavalDifficulty; label: string }[];
  recordLabel: string;
  labels: { subtitle: string; tagline: string; difficulty: string; difficultyHint: string; play: string; resume: string; settings: string };
  canResume: boolean;
  onDifficulty: (value: NavalDifficulty) => void;
  onPlay: () => void;
  onResume: () => void;
  onSettings: () => void;
};

export function NavalMenu({
  difficulty,
  difficultyOptions,
  recordLabel,
  labels,
  canResume,
  onDifficulty,
  onPlay,
  onResume,
  onSettings,
}: NavalMenuProps) {
  const primary = "bg-naval text-white hover:brightness-110";
  const secondary = "border border-line-strong bg-surface text-ink hover:bg-chip";
  const button = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold transition";

  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <div aria-hidden="true" className="rounded-2xl bg-naval px-5 py-4 max-[899px]:px-4 max-[899px]:py-3">
        <div className="h-9 w-[180px] max-[899px]:h-7 max-[899px]:w-[140px]">
          <ShipShape size={5} horizontal tone="normal" />
        </div>
      </div>
      <p className="max-w-xl text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{labels.subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{labels.tagline}</p>

      <div className="flex w-full max-w-sm flex-col gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{labels.difficulty}</p>
        <div role="group" aria-label={labels.difficulty} className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface p-1">
          {difficultyOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={option.value === difficulty}
              onClick={() => onDifficulty(option.value)}
              className={`h-11 rounded-[9px] text-sm font-semibold transition ${
                option.value === difficulty ? "bg-ink text-white" : "text-ink hover:bg-chip"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="min-h-10 text-sm leading-5 text-muted">{labels.difficultyHint}</p>
        <p className="self-center rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">{recordLabel}</p>
      </div>

      <div className="grid w-full max-w-sm gap-3">
        {canResume ? (
          <button type="button" onClick={onResume} className={`${button} ${primary}`}>
            <RotateCcw size={18} aria-hidden="true" />
            {labels.resume}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} className={`${button} ${canResume ? secondary : primary}`}>
          <Play size={18} aria-hidden="true" />
          {labels.play}
        </button>
        <button type="button" onClick={onSettings} className={`${button} ${secondary}`}>
          <Settings size={18} aria-hidden="true" />
          {labels.settings}
        </button>
      </div>
    </div>
  );
}
