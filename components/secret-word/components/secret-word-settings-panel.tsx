import type { SecretWordSettings } from "@/components/secret-word/game/types";

type Toggle = "soundEnabled" | "alphabetical" | "anyLetters";

export function SecretWordSettingsPanel({
  title,
  backLabel,
  options,
  settings,
  onBack,
  onChange,
}: {
  title: string;
  backLabel: string;
  options: { field: Toggle; label: string; hint?: string }[];
  settings: SecretWordSettings;
  onBack: () => void;
  onChange: (field: Toggle, value: boolean) => void;
}) {
  return (
    <section className="w-full py-2">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
        <button type="button" onClick={onBack} className="min-h-11 rounded-xl border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-chip">
          {backLabel}
        </button>
      </div>
      <div className="mt-6 grid gap-3 rounded-2xl border border-line bg-ground p-5">
        {options.map(({ field, label, hint }) => (
          <div key={field}>
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-ink">
              <input type="checkbox" checked={settings[field]} onChange={(event) => onChange(field, event.target.checked)} />
              {label}
            </label>
            {hint ? <p className="pl-7 text-sm leading-6 text-muted">{hint}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}
