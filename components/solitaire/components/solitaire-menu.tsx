"use client";

import { Play, RotateCcw, Settings, Share2 } from "lucide-react";

type SolitaireMenuProps = {
  subtitle: string;
  /** Frase curta mostrada no lugar do subtítulo no celular. */
  tagline: string;
  modeLabel: string;
  playLabel: string;
  continueLabel: string;
  settingsLabel: string;
  shareLabel: string;
  stats: string[];
  canContinue: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onSettings: () => void;
  onShare: () => void;
};

export function SolitaireMenu({
  subtitle,
  tagline,
  modeLabel,
  playLabel,
  continueLabel,
  settingsLabel,
  shareLabel,
  stats,
  canContinue,
  onPlay,
  onContinue,
  onSettings,
  onShare,
}: SolitaireMenuProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5 py-4 text-center min-[900px]:min-h-[480px] min-[900px]:gap-6 min-[900px]:py-6">
      <p className="max-w-xl whitespace-pre-line text-base leading-7 text-muted md:text-lg max-[899px]:hidden">{subtitle}</p>
      <p className="max-w-xl text-base font-semibold leading-6 text-ink min-[900px]:hidden">{tagline}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-lg bg-solitaire-soft px-3 py-1.5 text-sm font-semibold text-solitaire-ink">{modeLabel}</span>
        {stats.map((stat) => (
          <span key={stat} className="rounded-lg bg-chip px-3 py-1.5 text-sm font-semibold text-ink">
            {stat}
          </span>
        ))}
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3 min-[900px]:grid-cols-1">
        {canContinue ? (
          <button
            type="button"
            onClick={onContinue}
            className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-solitaire px-6 text-base font-bold text-ink transition hover:brightness-95 min-[900px]:col-span-1"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {continueLabel}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onPlay}
          className={`col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold transition min-[900px]:col-span-1 ${
            canContinue ? "border border-line-strong bg-surface text-ink hover:bg-chip" : "bg-solitaire text-ink hover:brightness-95"
          }`}
        >
          <Play size={18} aria-hidden="true" />
          {playLabel}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Settings size={18} aria-hidden="true" />
          {settingsLabel}
        </button>
        <button
          type="button"
          onClick={onShare}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-[15px] font-semibold text-ink transition hover:bg-chip min-[900px]:px-6 min-[900px]:text-base"
        >
          <Share2 size={18} aria-hidden="true" />
          {shareLabel}
        </button>
      </div>
    </div>
  );
}
