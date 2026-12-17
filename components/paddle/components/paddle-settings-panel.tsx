"use client";

import type { PaddleDifficulty, PaddleSettings, PaddleTarget } from "@/components/paddle/game/types";

type PaddleSettingsPanelProps = {
  title: string;
  backLabel: string;
  difficultyLabel: string;
  difficultyNames: Record<PaddleDifficulty, string>;
  targetLabel: string;
  targetName: (target: PaddleTarget) => string;
  volumeLabel: string;
  muteLabel: string;
  settings: PaddleSettings;
  onBack: () => void;
  onFieldChange: <K extends keyof PaddleSettings>(field: K, value: PaddleSettings[K]) => void;
};

const choice = (active: boolean) =>
  `min-h-12 rounded-xl px-4 py-3 font-semibold ${active ? "bg-paddle text-ink" : "border border-line-strong bg-surface text-ink hover:bg-chip"}`;

export function PaddleSettingsPanel({
  title,
  backLabel,
  difficultyLabel,
  difficultyNames,
  targetLabel,
  targetName,
  volumeLabel,
  muteLabel,
  settings,
  onBack,
  onFieldChange,
}: PaddleSettingsPanelProps) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip"
        >
          {backLabel}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{difficultyLabel}</p>
          <div role="group" aria-label={difficultyLabel} className="mt-4 grid gap-2 sm:grid-cols-3">
            {(["easy", "normal", "hard"] as const).map((difficulty) => (
              <button
                key={difficulty}
                type="button"
                aria-pressed={settings.difficulty === difficulty}
                onClick={() => onFieldChange("difficulty", difficulty)}
                className={choice(settings.difficulty === difficulty)}
              >
                {difficultyNames[difficulty]}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{targetLabel}</p>
          <div role="group" aria-label={targetLabel} className="mt-4 grid grid-cols-3 gap-2">
            {([5, 7, 11] as const).map((target) => (
              <button
                key={target}
                type="button"
                aria-pressed={settings.targetScore === target}
                onClick={() => onFieldChange("targetScore", target)}
                className={choice(settings.targetScore === target)}
              >
                {targetName(target)}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="block text-xs font-bold uppercase tracking-[0.08em] text-subtle" htmlFor="paddle-volume">
            {volumeLabel}: {settings.volume}%
          </label>
          <input
            id="paddle-volume"
            type="range"
            min={0}
            max={100}
            value={settings.volume}
            onChange={(event) => onFieldChange("volume", Number(event.target.value))}
            className="mt-4 w-full accent-paddle"
          />
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input type="checkbox" checked={settings.muted} onChange={(event) => onFieldChange("muted", event.target.checked)} />
            {muteLabel}
          </label>
        </div>
      </div>
    </section>
  );
}
