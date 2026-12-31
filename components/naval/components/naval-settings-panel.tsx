"use client";

import type { NavalDifficulty, NavalSettings } from "@/components/naval/game/types";

type NavalSettingsPanelProps = {
  settings: NavalSettings;
  labels: {
    title: string;
    back: string;
    difficulty: string;
    rules: string;
    rulesNote: string;
    hitAgain: string;
    hitAgainHint: string;
    touching: string;
    touchingHint: string;
    sound: string;
  };
  difficultyOptions: { value: NavalDifficulty; label: string }[];
  onBack: () => void;
  onFieldChange: <K extends keyof NavalSettings>(field: K, value: NavalSettings[K]) => void;
};

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-start gap-3 py-2 text-sm font-semibold text-ink">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 accent-naval" />
      <span className="flex flex-col gap-0.5">
        {label}
        {hint ? <span className="font-normal leading-5 text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function NavalSettingsPanel({ settings, labels, difficultyOptions, onBack, onFieldChange }: NavalSettingsPanelProps) {
  const card = "rounded-2xl border border-line bg-ground p-5";
  const heading = "text-xs font-bold uppercase tracking-[0.08em] text-subtle";
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{labels.title}</h2>
        <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip">
          {labels.back}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <div className={card}>
          <p className={heading}>{labels.difficulty}</p>
          <div role="group" aria-label={labels.difficulty} className="mt-3 flex flex-wrap gap-2">
            {difficultyOptions.map((option) => {
              const active = option.value === settings.difficulty;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFieldChange("difficulty", option.value)}
                  className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition ${
                    active ? "bg-naval text-white" : "border border-line-strong bg-surface text-ink hover:bg-chip"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={card}>
          <p className={`${heading} mb-2`}>{labels.rules}</p>
          <Toggle label={labels.hitAgain} hint={labels.hitAgainHint} checked={settings.hitAgain} onChange={(value) => onFieldChange("hitAgain", value)} />
          <Toggle label={labels.touching} hint={labels.touchingHint} checked={settings.allowTouching} onChange={(value) => onFieldChange("allowTouching", value)} />
          <p className="mt-2 text-sm leading-5 text-muted">{labels.rulesNote}</p>
        </div>

        <div className={card}>
          <Toggle label={labels.sound} checked={settings.soundEnabled} onChange={(value) => onFieldChange("soundEnabled", value)} />
        </div>
      </div>
    </section>
  );
}
