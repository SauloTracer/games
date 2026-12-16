"use client";

import type { ReversiSettings } from "@/components/reversi/game/types";

type Option<T extends string> = { value: T; label: string };

type ReversiSettingsPanelProps = {
  settings: ReversiSettings;
  labels: {
    title: string;
    back: string;
    mode: string;
    difficulty: string;
    color: string;
    hints: string;
    sound: string;
  };
  modeOptions: Option<ReversiSettings["mode"]>[];
  difficultyOptions: Option<ReversiSettings["difficulty"]>[];
  colorOptions: Option<ReversiSettings["color"]>[];
  onBack: () => void;
  onFieldChange: <K extends keyof ReversiSettings>(field: K, value: ReversiSettings[K]) => void;
};

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="rounded-2xl border border-line bg-ground p-5">
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-subtle">{label}</p>
      <div role="group" aria-label={label} className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition ${
                active ? "bg-reversi text-white" : "border border-line-strong bg-surface text-ink hover:bg-chip"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ReversiSettingsPanel({
  settings,
  labels,
  modeOptions,
  difficultyOptions,
  colorOptions,
  onBack,
  onFieldChange,
}: ReversiSettingsPanelProps) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{labels.title}</h2>
        <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip">
          {labels.back}
        </button>
      </div>

      <div className="mt-6 grid gap-4">
        <Choice label={labels.mode} options={modeOptions} value={settings.mode} onChange={(value) => onFieldChange("mode", value)} />
        {settings.mode === "cpu" ? (
          <>
            <Choice
              label={labels.difficulty}
              options={difficultyOptions}
              value={settings.difficulty}
              onChange={(value) => onFieldChange("difficulty", value)}
            />
            <Choice label={labels.color} options={colorOptions} value={settings.color} onChange={(value) => onFieldChange("color", value)} />
          </>
        ) : null}

        <div className="rounded-2xl border border-line bg-ground p-5">
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.showHints}
              onChange={(event) => onFieldChange("showHints", event.target.checked)}
              className="accent-reversi"
            />
            {labels.hints}
          </label>
          <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(event) => onFieldChange("soundEnabled", event.target.checked)}
              className="accent-reversi"
            />
            {labels.sound}
          </label>
        </div>
      </div>
    </section>
  );
}
