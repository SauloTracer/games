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
    shots: string;
    shotsOptions: { value: NavalSettings["shotsPerTurn"]; label: string }[];
    showHits: string;
    showHitsHint: string;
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

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition ${
              active ? "bg-naval text-white" : "border border-line-strong bg-surface text-ink hover:bg-chip"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className={`flex min-h-11 items-start gap-3 py-2 text-sm font-semibold text-ink ${disabled ? "opacity-50" : ""}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="mt-1 accent-naval" />
      <span className="flex flex-col gap-0.5">
        {label}
        {hint ? <span className="font-normal leading-5 text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function NavalSettingsPanel({ settings, labels, difficultyOptions, onBack, onFieldChange }: NavalSettingsPanelProps) {
  const single = settings.shotsPerTurn === 1;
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
          <div className="mt-3">
            <Choice label={labels.difficulty} options={difficultyOptions} value={settings.difficulty} onChange={(value) => onFieldChange("difficulty", value)} />
          </div>
        </div>

        <div className={card}>
          <p className={`${heading} mb-2`}>{labels.rules}</p>
          <p className="mb-2 text-sm font-semibold text-ink">{labels.shots}</p>
          <Choice label={labels.shots} options={labels.shotsOptions} value={settings.shotsPerTurn} onChange={(value) => onFieldChange("shotsPerTurn", value)} />
          <div className="h-2" />
          <Toggle
            label={labels.showHits}
            hint={labels.showHitsHint}
            checked={single || settings.showHits}
            disabled={single}
            onChange={(value) => onFieldChange("showHits", value)}
          />
          <Toggle label={labels.hitAgain} hint={labels.hitAgainHint} checked={single && settings.hitAgain} disabled={!single} onChange={(value) => onFieldChange("hitAgain", value)} />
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
