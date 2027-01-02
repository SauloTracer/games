import { CalendarDays, Play, RotateCcw, Settings } from "lucide-react";
import { Segmented } from "@/components/game-layout";
import { WORD_LENGTHS } from "@/components/secret-word/game/engine";
import type { WordLength } from "@/components/secret-word/game/types";

const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-secretWord px-4 text-base font-bold text-white transition hover:brightness-95";
const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink transition hover:bg-chip";

export function SecretWordMenu({
  labels,
  length,
  stats,
  canResume,
  onLength,
  onPlay,
  onResume,
  onDaily,
  onSettings,
}: {
  labels: { subtitle: string; length: string; play: string; resume: string; daily: string; settings: string };
  length: WordLength;
  stats: string[];
  canResume: boolean;
  onLength: (length: WordLength) => void;
  onPlay: () => void;
  onResume: () => void;
  onDaily: () => void;
  onSettings: () => void;
}) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6">
      <p className="max-w-md text-base leading-7 text-muted md:text-lg">{labels.subtitle}</p>
      <div className="flex flex-col items-center gap-2">
        <p className="text-sm font-semibold text-ink">{labels.length}</p>
        <Segmented
          label={labels.length}
          options={WORD_LENGTHS.map((value) => ({ key: String(value), label: String(value), active: value === length, onClick: () => onLength(value) }))}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {stats.map((stat) => (
          <span key={stat} className="rounded-lg bg-secretWord-soft px-3 py-1.5 text-sm font-semibold text-secretWord-ink">
            {stat}
          </span>
        ))}
      </div>
      <div className="grid w-full max-w-sm gap-3">
        {canResume ? (
          <button type="button" onClick={onResume} className={primary}>
            <RotateCcw size={18} aria-hidden="true" />
            {labels.resume}
          </button>
        ) : null}
        <button type="button" onClick={onPlay} className={canResume ? secondary : primary}>
          <Play size={18} aria-hidden="true" />
          {labels.play}
        </button>
        <button type="button" onClick={onDaily} className={secondary}>
          <CalendarDays size={18} aria-hidden="true" />
          {labels.daily}
        </button>
        <button type="button" onClick={onSettings} className={secondary}>
          <Settings size={18} aria-hidden="true" />
          {labels.settings}
        </button>
      </div>
    </div>
  );
}
