"use client";

export type DifficultyOption = { id: string; label: string; detail: string; active: boolean; onSelect: () => void };

export function DifficultyPicker({ label, options }: { label: string; options: DifficultyOption[] }) {
  return (
    <div role="group" aria-label={label} className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.active}
          onClick={option.onSelect}
          className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 py-2 transition ${
            option.active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-chip"
          }`}
        >
          <span className="text-sm font-bold">{option.label}</span>
          <span className={`text-xs font-semibold ${option.active ? "text-white/75" : "text-subtle"}`}>{option.detail}</span>
        </button>
      ))}
    </div>
  );
}
